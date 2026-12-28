/**
 * 찜 기능 테스트 (실제 Postgres 사용)
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { deleteAdminProduct } from "@/lib/admin/admin-product-service";
import {
  getWishlistProductIds,
  listWishlistProducts,
  setWishlistItem,
} from "@/lib/wishlist/wishlist-service";

import {
  createTestPool,
  hasTestDatabase,
  insertMember,
  insertProduct,
  resetDatabase,
} from "./helpers/test-db";

const pool = createTestPool();

describe.skipIf(!hasTestDatabase)("찜 서비스", () => {
  let memberId: string;
  let otherMemberId: string;

  beforeEach(async () => {
    await resetDatabase(pool);
    memberId = await insertMember(pool);
    otherMemberId = await insertMember(pool, { name: "이웃" });
    await insertProduct(pool, { id: "daiso:1", price: 5000 });
    await insertProduct(pool, {
      id: "ikea:2",
      price: 12900,
      stock: 0,
      saleStatus: "SOLD_OUT",
    });
  });

  afterAll(async () => {
    await pool.end();
  });

  it("최근에 찜한 순서로 보여 주고 품절 상품도 포함한다", async () => {
    await setWishlistItem(pool, memberId, { productId: "daiso:1", isWished: true });
    await setWishlistItem(pool, memberId, { productId: "ikea:2", isWished: true });

    const products = await listWishlistProducts(pool, memberId);
    expect(products.map((product) => product.id)).toEqual(["ikea:2", "daiso:1"]);
    expect(products[0].status).toBe("SOLD_OUT");
  });

  it("같은 요청이 반복되어도 결과가 같다", async () => {
    const add = { productId: "daiso:1", isWished: true };
    await Promise.all([
      setWishlistItem(pool, memberId, add),
      setWishlistItem(pool, memberId, add),
    ]);
    expect(await getWishlistProductIds(pool, memberId)).toEqual(["daiso:1"]);

    const remove = { productId: "daiso:1", isWished: false };
    await setWishlistItem(pool, memberId, remove);
    await setWishlistItem(pool, memberId, remove);
    expect(await getWishlistProductIds(pool, memberId)).toEqual([]);
  });

  it("다른 회원의 찜에는 영향을 주지 않는다", async () => {
    await setWishlistItem(pool, memberId, { productId: "daiso:1", isWished: true });
    await setWishlistItem(pool, otherMemberId, { productId: "daiso:1", isWished: false });

    expect(await getWishlistProductIds(pool, memberId)).toEqual(["daiso:1"]);
    expect(await getWishlistProductIds(pool, otherMemberId)).toEqual([]);
  });

  it("없는 상품은 찜할 수 없다", async () => {
    await expect(
      setWishlistItem(pool, memberId, { productId: "daiso:999", isWished: true }),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("상품을 삭제하면 찜도 함께 지워진다", async () => {
    await setWishlistItem(pool, memberId, { productId: "daiso:1", isWished: true });
    await deleteAdminProduct(pool, "daiso:1");

    expect(await getWishlistProductIds(pool, memberId)).toEqual([]);
  });
});
