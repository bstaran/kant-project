/**
 * 관리자 통계 화면 집계 로직
 *
 * 주문 집계는 대시보드 요약 카드와 같은 기준을 씁니다.
 * - 취소 주문은 제외
 * - DB 서버 시간대와 상관없이 한국 시간으로 날짜를 나눔
 *
 * 브랜드 비교와 패키지 예산 배분은 기간과 상관없이 현재 상태를 집계합니다.
 */
import { PRODUCT_BRANDS } from "@/lib/constants";
import type { Queryable } from "@/lib/db-types";
import {
  PRODUCT_CATEGORIES,
  toProductCategory,
} from "@/lib/products/product-category";
import { DISPLAY_RATING_SQL, REVIEW_SUMMARY_JOIN } from "@/lib/products/product-rating";
import type { AnalyticsDays } from "@/lib/validation/analytics-input";
import type {
  BrandComparison,
  CategoryBudget,
  CategorySales,
  DailySales,
  PopularProduct,
} from "@/types/admin";

export const POPULAR_PRODUCT_COUNT = 5;

interface DailySalesRow {
  date: string;
  order_count: string;
  sales_amount: string;
}

interface CategoryAmountRow {
  category: string;
  amount: string;
}

interface CategoryShare {
  category: CategorySales["category"];
  amount: number;
  percentage: number;
}

interface BrandComparisonRow {
  brand: string;
  average_price: string | null;
  average_rating: string | null;
}

/**
 * DB 카테고리별 금액을 화면 카테고리로 묶고 비율을 계산합니다.
 * 금액이 없는 카테고리는 빼고, 전체 금액이 0이면 빈 배열을 반환합니다.
 */
function toCategoryShares(rows: CategoryAmountRow[]): CategoryShare[] {
  const amounts = new Map<CategoryShare["category"], number>();
  let totalAmount = 0;

  for (const row of rows) {
    const category = toProductCategory(row.category) ?? "기타";
    const amount = Number(row.amount);
    amounts.set(category, (amounts.get(category) ?? 0) + amount);
    totalAmount += amount;
  }

  return [...PRODUCT_CATEGORIES, "기타" as const].flatMap((category) => {
    const amount = amounts.get(category) ?? 0;

    if (amount === 0) {
      return [];
    }

    const percentage = Math.round((amount / totalAmount) * 1000) / 10;
    return [{ category, amount, percentage }];
  });
}

interface PopularProductRow {
  id: string;
  name: string;
  brand: PopularProduct["brand"];
  sold_quantity: string;
}

/**
 * 최근 days일의 일별 주문 수와 매출 (오래된 날짜부터)
 * 주문이 없는 날도 0으로 채워 항상 days개를 반환합니다.
 */
export async function getDailySales(
  db: Queryable,
  days: AnalyticsDays,
): Promise<DailySales[]> {
  // NOTE: 취소 제외 조건을 WHERE 에 두면 주문이 없는 날짜까지 사라지므로 ON 에 둡니다.
  const result = await db.query<DailySalesRow>(
    `WITH days AS (
       SELECT (now() AT TIME ZONE 'Asia/Seoul')::date - days_ago AS day
         FROM generate_series(0, $1::int - 1) AS days_ago
     )
     SELECT to_char(days.day, 'YYYY-MM-DD') AS date,
            COUNT(o.id) AS order_count,
            COALESCE(SUM(o.total_amount), 0) AS sales_amount
       FROM days
       LEFT JOIN orders o
         ON (o.ordered_at AT TIME ZONE 'Asia/Seoul')::date = days.day
        AND o.status <> 'CANCELLED'
      GROUP BY days.day
      ORDER BY days.day`,
    [days],
  );

  // pg 는 COUNT 와 SUM 결과(BIGINT)를 문자열로 돌려줍니다.
  return result.rows.map((row) => ({
    date: row.date,
    orderCount: Number(row.order_count),
    salesAmount: Number(row.sales_amount),
  }));
}

/**
 * 최근 days일의 카테고리별 판매 금액과 비율
 * 상품 가격이 나중에 바뀌어도 달라지지 않도록 주문 당시 단가로 계산합니다.
 */
export async function getCategorySales(
  db: Queryable,
  days: AnalyticsDays,
): Promise<CategorySales[]> {
  const result = await db.query<CategoryAmountRow>(
    `SELECT p.category,
            SUM(oi.price::bigint * oi.quantity) AS amount
       FROM order_item oi
       JOIN orders o ON o.id = oi.order_id
       JOIN product p ON p.id = oi.product_id
      WHERE o.status <> 'CANCELLED'
        AND (o.ordered_at AT TIME ZONE 'Asia/Seoul')::date
            BETWEEN (now() AT TIME ZONE 'Asia/Seoul')::date - ($1::int - 1)
                AND (now() AT TIME ZONE 'Asia/Seoul')::date
      GROUP BY p.category`,
    [days],
  );

  return toCategoryShares(result.rows).map(
    ({ category, amount, percentage }) => ({
      category,
      salesAmount: amount,
      percentage,
    }),
  );
}

/**
 * 등록된 상품의 브랜드별 평균 가격(원)과 평균 평점(점)
 * 평점은 쇼핑몰 화면과 같은 기준(리뷰 평균, 없으면 등록된 평점)을 씁니다.
 * 평점이 없는 상품은 평점 평균에서만 빠지고, 집계할 값이 없으면 null 입니다.
 */
export async function getBrandComparisons(
  db: Queryable,
): Promise<BrandComparison[]> {
  // NOTE: AVG 는 NULL 을 건너뛰므로 누락된 평점이 0점으로 계산되지 않습니다.
  const result = await db.query<BrandComparisonRow>(
    `SELECT p.brand,
            ROUND(AVG(p.price)) AS average_price,
            ROUND(AVG(${DISPLAY_RATING_SQL}), 2) AS average_rating
       FROM product p
       ${REVIEW_SUMMARY_JOIN}
      WHERE p.brand = ANY($1::text[])
      GROUP BY p.brand`,
    [PRODUCT_BRANDS],
  );

  return PRODUCT_BRANDS.map((brand) => {
    const row = result.rows.find((item) => item.brand === brand);
    const averagePrice = row?.average_price ?? null;
    const averageRating = row?.average_rating ?? null;

    // pg 는 NUMERIC 도 문자열로 돌려줍니다.
    return {
      brand,
      averagePrice: averagePrice === null ? null : Number(averagePrice),
      averageRating: averageRating === null ? null : Number(averageRating),
    };
  });
}

/**
 * 최근 days일의 인기 상품 상위 5개 (판매 수량이 많은 순)
 * 상품 목록의 인기순 정렬과 산식, 동점 처리 순서를 맞춥니다.
 */
export async function getPopularProducts(
  db: Queryable,
  days: AnalyticsDays,
): Promise<PopularProduct[]> {
  const result = await db.query<PopularProductRow>(
    `SELECT p.id, p.name, p.brand,
            SUM(oi.quantity) AS sold_quantity
       FROM order_item oi
       JOIN orders o ON o.id = oi.order_id
       JOIN product p ON p.id = oi.product_id
      WHERE o.status <> 'CANCELLED'
        AND (o.ordered_at AT TIME ZONE 'Asia/Seoul')::date
            BETWEEN (now() AT TIME ZONE 'Asia/Seoul')::date - ($1::int - 1)
                AND (now() AT TIME ZONE 'Asia/Seoul')::date
      GROUP BY p.id
      ORDER BY SUM(oi.quantity) DESC, p.created_at DESC, p.id
      LIMIT $2`,
    [days, POPULAR_PRODUCT_COUNT],
  );

  return result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    brand: row.brand,
    soldQuantity: Number(row.sold_quantity),
  }));
}

/**
 * 회원들이 현재 자취 패키지에 담아 둔 금액의 카테고리별 배분
 * 아직 주문 전이므로 패키지 화면의 합계처럼 현재 상품 가격으로 계산합니다.
 */
export async function getCategoryBudgets(
  db: Queryable,
): Promise<CategoryBudget[]> {
  // NOTE: 탈퇴해도 package 행은 남으므로 활성 회원만 집계합니다.
  const result = await db.query<CategoryAmountRow>(
    `SELECT p.category,
            SUM(p.price::bigint * pk.quantity) AS amount
       FROM package pk
       JOIN product p ON p.id = pk.product_id
       JOIN member m ON m.id = pk.member_id
      WHERE m.status = 'ACTIVE'
      GROUP BY p.category`,
  );

  return toCategoryShares(result.rows).map(
    ({ category, amount, percentage }) => ({
      category,
      budgetAmount: amount,
      percentage,
    }),
  );
}
