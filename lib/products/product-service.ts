/**
 * 상품 조회 비즈니스 로직 (Supabase product 테이블)
 *
 * - listProducts: 목록/검색/필터/정렬/페이지 (메인, 목록, 검색 화면)
 * - getProduct: 상품 1개 (상세 화면)
 *
 * 화면에서 쓰는 모양은 팀 공통 타입 Product(types/product.ts)입니다.
 * DB 컬럼(width_cm, sale_status...)과 이름이 다른 부분은 toProduct 에서 바꿉니다.
 */
import { DISPLAY_RATING_SQL, REVIEW_SUMMARY_JOIN } from "@/lib/products/product-rating";
import { ServiceError } from "@/lib/service-error";
import {
  getCategorySearchValues,
  isProductCategory,
  toProductCategory,
} from "@/lib/products/product-category";

import type { Queryable } from "@/lib/db-types";
import type { PaginatedResult } from "@/types/pagination";
import type {
  Product,
  ProductBrand,
  ProductFilterParams,
  ProductId,
  ProductSort,
  ProductStatus,
} from "@/types/product";

interface ProductRow {
  id: string;
  name: string;
  brand: ProductBrand;
  product_code: string;
  category: string;
  price: number;
  // NOTE: NUMERIC 컬럼은 pg 가 소수점 정밀도를 지키려고 문자열로 돌려줍니다.
  width_cm: string | null;
  depth_cm: string | null;
  height_cm: string | null;
  rating: string | null;
  review_rating: string | null;
  review_count: string | null;
  tags: string[] | null;
  image_url: string | null;
  source_url: string | null;
  description: string | null;
  stock: number;
  sale_status: ProductStatus;
  created_at: Date;
}

export type ProductQuery = Required<Pick<ProductFilterParams, "sort" | "page" | "limit">> &
  ProductFilterParams;

const PRODUCT_COLUMNS = `
  p.id, p.name, p.brand, p.product_code, p.category, p.price,
  p.width_cm, p.depth_cm, p.height_cm, p.rating, p.tags,
  p.image_url, p.source_url, p.description, p.stock, p.sale_status, p.created_at,
  rv.review_rating, rv.review_count`;

// 정렬 기준. 같은 값이면 id 로 한 번 더 정렬해 페이지를 넘겨도 순서가 흔들리지 않게 합니다.
const ORDER_BY: Record<ProductSort, string> = {
  latest: "p.created_at DESC, p.id",
  "price-asc": "p.price ASC, p.id",
  "price-desc": "p.price DESC, p.id",
  "rating-desc": `${DISPLAY_RATING_SQL} DESC NULLS LAST, p.id`,
  // 인기순: 취소되지 않은 주문에서 팔린 수량이 많은 순
  popular: "sold_quantity DESC, p.created_at DESC, p.id",
};

// LIKE 검색에서 특수 문자(%, _, \)를 글자 그대로 찾도록 앞에 \ 를 붙입니다.
const LIKE_SPECIAL_CHARACTERS = /[%_\\]/g;

function toNumberOrNull(value: string | null): number | null {
  return value === null ? null : Number(value);
}

/**
 * DB 행(snake_case) → 화면용 Product(camelCase)
 */
function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    productCode: row.product_code,
    brand: row.brand,
    // NOTE: 알 수 없는 원본 카테고리는 그대로 보여 주기 위해 단언합니다. (상품 관리에서 정리 필요)
    category: toProductCategory(row.category) ?? (row.category as Product["category"]),
    name: row.name,
    price: row.price,
    rating: toNumberOrNull(row.rating),
    reviewRating: toNumberOrNull(row.review_rating),
    reviewCount: Number(row.review_count ?? 0),
    width: toNumberOrNull(row.width_cm),
    depth: toNumberOrNull(row.depth_cm),
    height: toNumberOrNull(row.height_cm),
    stock: row.stock,
    status: row.sale_status,
    imageUrl: row.image_url,
    sourceUrl: row.source_url,
    tags: row.tags ?? [],
    description: row.description,
    createdAt: row.created_at.toISOString(),
  };
}

function escapeLikePattern(keyword: string): string {
  return keyword.replace(LIKE_SPECIAL_CHARACTERS, (character) => `\\${character}`);
}

/**
 * 조회 조건 → SQL WHERE 절과 파라미터.
 * 사용자 입력은 절대 SQL 문자열에 직접 넣지 않고 $1, $2 ... 파라미터로만 넘깁니다.
 */
function buildWhereClause(filter: ProductQuery): { where: string; values: unknown[] } {
  const conditions: string[] = [];
  const values: unknown[] = [];

  function addValue(value: unknown): string {
    values.push(value);
    return `$${values.length}`;
  }

  if (filter.q) {
    const pattern = addValue(`%${escapeLikePattern(filter.q)}%`);
    // 상품명, 품번, 브랜드, 태그 중 하나라도 검색어를 포함하면 결과에 나옵니다.
    conditions.push(`(
      p.name ILIKE ${pattern}
      OR p.product_code ILIKE ${pattern}
      OR p.brand ILIKE ${pattern}
      OR EXISTS (SELECT 1 FROM unnest(p.tags) AS tag WHERE tag ILIKE ${pattern})
    )`);
  }

  if (filter.brand) {
    conditions.push(`p.brand = ${addValue(filter.brand)}`);
  }

  if (filter.category) {
    const categories = addValue(getCategorySearchValues(filter.category));
    conditions.push(`p.category = ANY(${categories}::text[])`);
  }

  // 내 공간 치수보다 작거나 같은 상품만 (치수 정보가 없는 상품은 들어가는지 알 수 없어 제외)
  if (filter.w !== undefined) {
    conditions.push(`p.width_cm <= ${addValue(filter.w)}`);
  }

  if (filter.d !== undefined) {
    conditions.push(`p.depth_cm <= ${addValue(filter.d)}`);
  }

  if (filter.h !== undefined) {
    conditions.push(`p.height_cm <= ${addValue(filter.h)}`);
  }

  return {
    where: conditions.length === 0 ? "" : `WHERE ${conditions.join(" AND ")}`,
    values,
  };
}

/**
 * 상품 목록 조회.
 * 1) 조건으로 WHERE 절을 만들고
 * 2) 인기순 정렬을 위해 주문 수량 합계(sold_quantity)를 붙이고
 * 3) COUNT(*) OVER () 로 전체 개수를 같은 쿼리에서 구한 뒤 LIMIT/OFFSET 으로 한 페이지만 돌려줍니다.
 */
export async function listProducts(
  db: Queryable,
  filter: ProductQuery,
): Promise<PaginatedResult<Product>> {
  const { where, values } = buildWhereClause(filter);
  const limitParam = `$${values.length + 1}`;
  const offsetParam = `$${values.length + 2}`;

  const result = await db.query<ProductRow & { total_count: string }>(
    `SELECT ${PRODUCT_COLUMNS},
            COALESCE(sales.sold_quantity, 0) AS sold_quantity,
            COUNT(*) OVER () AS total_count
       FROM product p
       LEFT JOIN (
         SELECT oi.product_id, SUM(oi.quantity) AS sold_quantity
           FROM order_item oi
           JOIN orders o ON o.id = oi.order_id
          WHERE o.status <> 'CANCELLED'
          GROUP BY oi.product_id
       ) sales ON sales.product_id = p.id
       ${REVIEW_SUMMARY_JOIN}
       ${where}
      ORDER BY ${ORDER_BY[filter.sort]}
      LIMIT ${limitParam} OFFSET ${offsetParam}`,
    [...values, filter.limit, (filter.page - 1) * filter.limit],
  );

  let totalCount = Number(result.rows[0]?.total_count ?? 0);

  // 범위를 벗어난 페이지는 행이 없어 전체 개수를 따로 셉니다.
  if (result.rows.length === 0 && filter.page > 1) {
    const countResult = await db.query<{ count: string }>(
      `SELECT COUNT(*) AS count FROM product p ${where}`,
      values,
    );
    totalCount = Number(countResult.rows[0].count);
  }

  return {
    items: result.rows.map(toProduct),
    page: filter.page,
    limit: filter.limit,
    totalCount,
  };
}

// 삭제된 상품은 제외하고 브라우저에서 전달한 순서대로 반환합니다.
export async function listProductsByIds(
  db: Queryable,
  ids: ProductId[],
): Promise<Product[]> {
  if (ids.length === 0) return [];

  const result = await db.query<ProductRow>(
    `SELECT ${PRODUCT_COLUMNS}
       FROM product p
       ${REVIEW_SUMMARY_JOIN}
      WHERE p.id = ANY($1::text[])
      ORDER BY array_position($1::text[], p.id)`,
    [ids],
  );
  return result.rows.map(toProduct);
}

/**
 * 상품 1개 조회. 없으면 404.
 */
export async function getProduct(db: Queryable, productId: ProductId): Promise<Product> {
  const result = await db.query<ProductRow>(
    `SELECT ${PRODUCT_COLUMNS}
       FROM product p
       ${REVIEW_SUMMARY_JOIN}
      WHERE p.id = $1`,
    [productId],
  );
  const row = result.rows[0];

  if (!row) {
    throw new ServiceError({
      status: 404,
      code: "PRODUCT_NOT_FOUND",
      message: "상품을 찾을 수 없어요.",
    });
  }

  return toProduct(row);
}

export type ComparisonProduct = Pick<Product, "id" | "name" | "price" | "brand"> & {
  width: number;
  depth: number;
  height: number;
};

// 현재 상품을 첫 번째로 두고 같은 브랜드, 비슷한 가로 길이 순으로 비교합니다.
export async function getSizeComparison(
  db: Queryable,
  product: Product,
): Promise<ComparisonProduct[]> {
  const { id, name, brand, category, price, width, depth, height } = product;
  if (!width || !depth || !height || width < 0 || depth < 0 || height < 0) return [];

  const categories = isProductCategory(category)
    ? getCategorySearchValues(category)
    : [category];
  const result = await db.query<ComparisonProduct>(
    `SELECT id, name, brand, price, width_cm::float8 AS width,
            depth_cm::float8 AS depth, height_cm::float8 AS height
       FROM product
      WHERE id <> $1 AND category = ANY($2::text[])
        AND width_cm > 0 AND depth_cm > 0 AND height_cm > 0
      ORDER BY (brand = $3) DESC, ABS(width_cm - $4), id
      LIMIT 4`,
    [id, categories, brand, width],
  );
  return [{ id, name, brand, price, width, depth, height }, ...result.rows];
}
