/**
 * 자취 패키지 비즈니스 로직 (DB 작업)
 *
 * ERD 의 package 테이블은 (member_id, product_id) 가 기본키입니다.
 * 즉 "회원 1명 + 상품 1개" 조합은 딱 한 줄만 존재할 수 있고,
 * 같은 상품을 또 담으면 새 줄 대신 quantity 를 늘립니다.
 *
 * 목표 예산은 member.target_budget 컬럼에 저장합니다.
 * 합계와 예산 게이지 퍼센트는 저장하지 않고 조회할 때마다 계산합니다(항상 최신 값).
 */
import { getMaxQuantity, isProductSoldOut } from "@/lib/package/package-item-availability";
import { ServiceError } from "@/lib/service-error";
import { MAX_ITEM_QUANTITY } from "@/lib/validation/package-input";

import type { Queryable } from "@/lib/db-types";
import type { PackageItemInput } from "@/lib/validation/package-input";
import type { MemberId } from "@/types/member";
import type { PackageItem, ShoppingPackage } from "@/types/package";
import type { ProductId, ProductStatus } from "@/types/product";

/**
 * DB 에서 읽어 온 행 모양 (컬럼명 그대로 snake_case)
 */
interface PackageItemRow {
  product_id: string;
  name: string;
  image_url: string | null;
  price: number;
  quantity: number;
  stock: number;
  sale_status: ProductStatus;
}

/**
 * 패키지에 없는 상품을 수정/삭제하려 할 때 쓰는 404 오류
 */
function createPackageItemNotFoundError(): ServiceError {
  return new ServiceError({
    status: 404,
    code: "PACKAGE_ITEM_NOT_FOUND",
    message: "패키지에 담긴 상품이 아니에요.",
  });
}

/**
 * 품절 상품을 담거나 수량을 바꾸려 할 때 쓰는 409 오류
 */
function createSoldOutError(): ServiceError {
  return new ServiceError({
    status: 409,
    code: "PRODUCT_NOT_ON_SALE",
    message: "품절된 상품이에요.",
  });
}

/**
 * 담을 수 있는 최대 수량을 넘었을 때 쓰는 409 오류.
 * 재고 때문인지, 한 상품 최대 수량(99개) 때문인지에 따라 안내 문장이 달라집니다.
 */
function createQuantityLimitError(stock: number): ServiceError {
  if (stock < MAX_ITEM_QUANTITY) {
    return new ServiceError({
      status: 409,
      code: "STOCK_LIMIT_EXCEEDED",
      message: `남은 재고가 ${stock}개예요. 장바구니에는 모두 합쳐 ${stock}개까지 담을 수 있어요.`,
    });
  }

  return new ServiceError({
    status: 409,
    code: "QUANTITY_LIMIT_EXCEEDED",
    message: `한 상품은 최대 ${MAX_ITEM_QUANTITY}개까지 담을 수 있어요.`,
  });
}

/**
 * DB 행(snake_case) → 팀 공통 PackageItem 모양({ product: {...}, quantity })으로 변환.
 * DB 컬럼 sale_status 는 화면 타입에서 status 라는 이름을 씁니다.
 */
function toPackageItem(row: PackageItemRow): PackageItem {
  return {
    product: {
      id: row.product_id,
      name: row.name,
      imageUrl: row.image_url,
      price: row.price,
      stock: row.stock,
      status: row.sale_status,
    },
    quantity: row.quantity,
  };
}

/**
 * 내 패키지 조회
 * 1) package 와 product 를 JOIN 해서 상품명/가격/이미지/재고까지 한 번에 읽고, 담은 순서대로 정렬
 * 2) member.target_budget 으로 목표 예산 읽기
 * 3) 합계 금액(가격 × 수량의 합)을 계산해서 함께 돌려줌 (팀 공통 ShoppingPackage 모양)
 */
export async function getPackage(
  db: Queryable,
  memberId: MemberId,
): Promise<ShoppingPackage> {
  const itemResult = await db.query<PackageItemRow>(
    `SELECT pk.product_id, p.name, p.image_url, p.price,
            pk.quantity, p.stock, p.sale_status
       FROM package pk
       JOIN product p ON p.id = pk.product_id
      WHERE pk.member_id = $1
      ORDER BY pk.added_at, pk.product_id`,
    [memberId],
  );
  const budgetResult = await db.query<{ target_budget: number | null }>(
    "SELECT target_budget FROM member WHERE id = $1",
    [memberId],
  );

  const items = itemResult.rows.map(toPackageItem);

  return {
    items,
    targetBudget: budgetResult.rows[0]?.target_budget ?? null,
    totalAmount: items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    ),
  };
}

/**
 * 상품 담기
 * 1) 상품이 있는지, 품절이 아닌지 확인 → 없으면 404, 품절이면 409
 * 2) INSERT ... ON CONFLICT: 처음 담는 상품이면 새 줄을 만들고,
 *    이미 담긴 상품이면(기본키 충돌) 기존 수량 + 새 수량으로 UPDATE
 * 3) 합친 수량이 남은 재고(최대 99개)를 넘으면 담지 않고 409
 */
export async function addPackageItem(
  db: Queryable,
  memberId: MemberId,
  { productId, quantity }: PackageItemInput,
): Promise<PackageItemInput> {
  const productResult = await db.query<{ stock: number; sale_status: ProductStatus }>(
    "SELECT stock, sale_status FROM product WHERE id = $1",
    [productId],
  );
  const product = productResult.rows[0];

  if (!product) {
    throw new ServiceError({
      status: 404,
      code: "PRODUCT_NOT_FOUND",
      message: "상품을 찾을 수 없어요.",
    });
  }

  if (isProductSoldOut({ stock: product.stock, status: product.sale_status })) {
    throw createSoldOutError();
  }

  const maxQuantity = getMaxQuantity(product.stock);

  // NOTE: 처음 담는 상품은 아래 INSERT 의 WHERE 조건을 거치지 않아 여기서 먼저 확인합니다.
  if (quantity > maxQuantity) {
    throw createQuantityLimitError(product.stock);
  }

  // NOTE: 합친 수량이 최대치를 넘으면 WHERE 조건 때문에 행이 반환되지 않습니다.
  const upsertResult = await db.query<{ quantity: number }>(
    `INSERT INTO package (member_id, product_id, quantity)
     VALUES ($1, $2, $3)
     ON CONFLICT (member_id, product_id)
     DO UPDATE SET quantity = package.quantity + EXCLUDED.quantity
      WHERE package.quantity + EXCLUDED.quantity <= $4
     RETURNING quantity`,
    [memberId, productId, quantity, maxQuantity],
  );
  const row = upsertResult.rows[0];

  if (!row) {
    throw createQuantityLimitError(product.stock);
  }

  return { productId, quantity: row.quantity };
}

/**
 * 수량 변경: 수량을 "더하기"가 아니라 보낸 값으로 "바꾸기".
 * 담겨 있지 않으면 404, 품절이거나 남은 재고보다 많으면 409
 */
export async function updatePackageItemQuantity(
  db: Queryable,
  memberId: MemberId,
  { productId, quantity }: PackageItemInput,
): Promise<PackageItemInput> {
  const productResult = await db.query<{ stock: number; sale_status: ProductStatus }>(
    `SELECT p.stock, p.sale_status
       FROM package pk
       JOIN product p ON p.id = pk.product_id
      WHERE pk.member_id = $1 AND pk.product_id = $2`,
    [memberId, productId],
  );
  const product = productResult.rows[0];

  if (!product) {
    throw createPackageItemNotFoundError();
  }

  if (isProductSoldOut({ stock: product.stock, status: product.sale_status })) {
    throw createSoldOutError();
  }

  if (quantity > getMaxQuantity(product.stock)) {
    throw createQuantityLimitError(product.stock);
  }

  const result = await db.query<{ quantity: number }>(
    `UPDATE package SET quantity = $3
      WHERE member_id = $1 AND product_id = $2
     RETURNING quantity`,
    [memberId, productId, quantity],
  );

  if (result.rowCount === 0) {
    throw createPackageItemNotFoundError();
  }

  return { productId, quantity };
}

/**
 * 개별 삭제. 지운 행이 0개면 담겨 있지 않던 상품이므로 404
 */
export async function removePackageItem(
  db: Queryable,
  memberId: MemberId,
  productId: ProductId,
): Promise<void> {
  const result = await db.query(
    "DELETE FROM package WHERE member_id = $1 AND product_id = $2",
    [memberId, productId],
  );

  if (result.rowCount === 0) {
    throw createPackageItemNotFoundError();
  }
}

/**
 * 전체 비우기. 지운 상품 종류 수를 돌려줍니다. 다른 회원 패키지는 member_id 조건으로 보호됩니다.
 */
export async function clearPackage(
  db: Queryable,
  memberId: MemberId,
): Promise<number> {
  const result = await db.query("DELETE FROM package WHERE member_id = $1", [
    memberId,
  ]);

  return result.rowCount ?? 0;
}

/**
 * 목표 예산 저장. member 테이블의 target_budget 컬럼을 바꿉니다. null 이면 예산 미설정.
 */
export async function updateTargetBudget(
  db: Queryable,
  memberId: MemberId,
  targetBudget: number | null,
): Promise<number | null> {
  const result = await db.query(
    "UPDATE member SET target_budget = $2 WHERE id = $1",
    [memberId, targetBudget],
  );

  if (result.rowCount === 0) {
    throw new ServiceError({
      status: 404,
      code: "MEMBER_NOT_FOUND",
      message: "회원 정보를 찾을 수 없어요.",
    });
  }

  return targetBudget;
}
