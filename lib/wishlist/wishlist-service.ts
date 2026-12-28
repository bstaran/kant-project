/**
 * 찜 비즈니스 로직 (DB 작업)
 *
 * wishlist 테이블은 (member_id, product_id) 가 기본키라 같은 상품을 두 번 찜할 수 없습니다.
 */
import { listProductsByIds } from "@/lib/products/product-service";
import { ServiceError } from "@/lib/service-error";

import type { Queryable } from "@/lib/db-types";
import type { WishlistInput } from "@/lib/validation/wishlist-input";
import type { MemberId } from "@/types/member";
import type { Product, ProductId } from "@/types/product";

// 찜한 상품 id 를 최근에 찜한 순서로 돌려줍니다.
export async function getWishlistProductIds(
  db: Queryable,
  memberId: MemberId,
): Promise<ProductId[]> {
  const result = await db.query<{ product_id: string }>(
    `SELECT product_id
       FROM wishlist
      WHERE member_id = $1
      ORDER BY created_at DESC, product_id`,
    [memberId],
  );

  return result.rows.map((row) => row.product_id);
}

// 품절 상품도 다시 입고될 수 있어 목록에 남겨 둡니다.
export async function listWishlistProducts(
  db: Queryable,
  memberId: MemberId,
): Promise<Product[]> {
  return listProductsByIds(db, await getWishlistProductIds(db, memberId));
}

async function addWishlistItem(
  db: Queryable,
  memberId: MemberId,
  productId: ProductId,
): Promise<void> {
  const productResult = await db.query("SELECT 1 FROM product WHERE id = $1", [productId]);

  if (productResult.rows.length === 0) {
    throw new ServiceError({
      status: 404,
      code: "PRODUCT_NOT_FOUND",
      message: "상품을 찾을 수 없어요.",
    });
  }

  await db.query(
    `INSERT INTO wishlist (member_id, product_id)
     VALUES ($1, $2)
     ON CONFLICT (member_id, product_id) DO NOTHING`,
    [memberId, productId],
  );
}

/**
 * 찜 여부를 원하는 상태로 맞춥니다.
 * 토글이 아니라서 같은 요청이 여러 번 와도 결과가 같습니다.
 */
export async function setWishlistItem(
  db: Queryable,
  memberId: MemberId,
  { productId, isWished }: WishlistInput,
): Promise<void> {
  if (isWished) {
    await addWishlistItem(db, memberId, productId);
    return;
  }

  await db.query("DELETE FROM wishlist WHERE member_id = $1 AND product_id = $2", [
    memberId,
    productId,
  ]);
}
