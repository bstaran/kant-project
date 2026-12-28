/**
 * 자취 패키지 기능 테스트 (실제 Postgres 사용)
 *
 * 담기, 같은 상품 수량 증가, 예산 저장, 수량 변경, 개별 삭제, 전체 비우기 후 합계가 맞는지 확인합니다.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { ServiceError } from "@/lib/service-error";
import {
  addPackageItem,
  clearPackage,
  getPackage,
  removePackageItem,
  updatePackageItemQuantity,
  updateTargetBudget,
} from "@/lib/package/package-service";

import {
  createTestPool,
  hasTestDatabase,
  insertMember,
  insertProduct,
  resetDatabase,
} from "./helpers/test-db";

const pool = createTestPool();

describe.skipIf(!hasTestDatabase)("자취 패키지 서비스", () => {
  let memberId: string;

  beforeEach(async () => {
    await resetDatabase(pool);
    memberId = await insertMember(pool);
    await insertProduct(pool, { id: "daiso:1", price: 5000 });
    await insertProduct(pool, { id: "ikea:2", price: 12900 });
    await insertProduct(pool, {
      id: "daiso:3",
      price: 3000,
      saleStatus: "SOLD_OUT",
    });
  });

  afterAll(async () => {
    await pool.end();
  });

  it("상품을 담으면 패키지 목록과 합계에 반영된다", async () => {
    await addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 2 });
    await addPackageItem(pool, memberId, { productId: "ikea:2", quantity: 1 });

    const summary = await getPackage(pool, memberId);

    expect(summary.items).toHaveLength(2);
    expect(summary.totalAmount).toBe(5000 * 2 + 12900);
    expect(summary.items[0]).toMatchObject({
      product: { id: "daiso:1", price: 5000, stock: 30, status: "ON_SALE" },
      quantity: 2,
    });
    expect(summary.items.map((item) => item.product.id)).toEqual([
      "daiso:1",
      "ikea:2",
    ]);
  });

  it("같은 상품을 다시 담으면 줄이 늘지 않고 수량이 증가한다", async () => {
    await addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 1 });
    const result = await addPackageItem(pool, memberId, {
      productId: "daiso:1",
      quantity: 2,
    });

    const summary = await getPackage(pool, memberId);

    expect(result.quantity).toBe(3);
    expect(summary.items.length).toBe(1);
    expect(summary.items[0].quantity).toBe(3);
  });

  it("수량 합이 99개를 넘으면 담지 않는다", async () => {
    await pool.query("UPDATE product SET stock = 200 WHERE id = 'daiso:1'");
    await addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 98 });

    await expect(
      addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 2 }),
    ).rejects.toMatchObject({ status: 409, code: "QUANTITY_LIMIT_EXCEEDED" });
    expect((await getPackage(pool, memberId)).items[0].quantity).toBe(98);
  });

  it("남은 재고와 같은 수량까지만 담을 수 있다", async () => {
    await expect(
      addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 31 }),
    ).rejects.toMatchObject({
      status: 409,
      code: "STOCK_LIMIT_EXCEEDED",
      message: expect.stringContaining("남은 재고가 30개"),
    });
    expect((await getPackage(pool, memberId)).items).toEqual([]);

    await addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 30 });
    await expect(
      addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 1 }),
    ).rejects.toMatchObject({ status: 409, code: "STOCK_LIMIT_EXCEEDED" });
    expect((await getPackage(pool, memberId)).items[0].quantity).toBe(30);
  });

  it("수량 변경도 남은 재고를 넘을 수 없다", async () => {
    await addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 1 });

    await expect(
      updatePackageItemQuantity(pool, memberId, { productId: "daiso:1", quantity: 31 }),
    ).rejects.toMatchObject({ status: 409, code: "STOCK_LIMIT_EXCEEDED" });
    expect((await getPackage(pool, memberId)).items[0].quantity).toBe(1);

    await updatePackageItemQuantity(pool, memberId, { productId: "daiso:1", quantity: 30 });
    expect((await getPackage(pool, memberId)).items[0].quantity).toBe(30);
  });

  it("담은 뒤 품절된 상품은 목록에 품절로 남고 수량은 못 바꾸지만 삭제는 된다", async () => {
    await addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 2 });
    await pool.query("UPDATE product SET sale_status = 'SOLD_OUT' WHERE id = 'daiso:1'");

    expect((await getPackage(pool, memberId)).items[0].product.status).toBe("SOLD_OUT");
    await expect(
      updatePackageItemQuantity(pool, memberId, { productId: "daiso:1", quantity: 1 }),
    ).rejects.toMatchObject({ status: 409, code: "PRODUCT_NOT_ON_SALE" });

    await removePackageItem(pool, memberId, "daiso:1");
    expect((await getPackage(pool, memberId)).items).toEqual([]);
  });

  it("판매 중이어도 재고가 0이면 품절로 거절한다", async () => {
    await pool.query("UPDATE product SET stock = 0 WHERE id = 'daiso:1'");

    await expect(
      addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 1 }),
    ).rejects.toMatchObject({ status: 409, code: "PRODUCT_NOT_ON_SALE" });
  });

  it("없는 상품은 404, 품절 상품은 409로 거절한다", async () => {
    await expect(
      addPackageItem(pool, memberId, { productId: "none", quantity: 1 }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      addPackageItem(pool, memberId, { productId: "daiso:3", quantity: 1 }),
    ).rejects.toMatchObject({ status: 409, code: "PRODUCT_NOT_ON_SALE" });
  });

  it("목표 예산을 저장하고 지울 수 있다", async () => {
    await updateTargetBudget(pool, memberId, 50000);
    expect((await getPackage(pool, memberId)).targetBudget).toBe(50000);

    await updateTargetBudget(pool, memberId, null);
    expect((await getPackage(pool, memberId)).targetBudget).toBeNull();
  });

  it("수량 변경, 개별 삭제 후 합계가 다시 계산된다", async () => {
    await addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 1 });
    await addPackageItem(pool, memberId, { productId: "ikea:2", quantity: 1 });

    await updatePackageItemQuantity(pool, memberId, {
      productId: "daiso:1",
      quantity: 4,
    });
    expect((await getPackage(pool, memberId)).totalAmount).toBe(5000 * 4 + 12900);

    await removePackageItem(pool, memberId, "ikea:2");
    const summary = await getPackage(pool, memberId);
    expect(summary.items.length).toBe(1);
    expect(summary.totalAmount).toBe(20000);
  });

  it("담기지 않은 상품을 바꾸거나 지우면 404", async () => {
    await expect(
      updatePackageItemQuantity(pool, memberId, {
        productId: "daiso:1",
        quantity: 2,
      }),
    ).rejects.toBeInstanceOf(ServiceError);
    await expect(
      removePackageItem(pool, memberId, "daiso:1"),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("전체 비우기는 내 패키지만 비운다", async () => {
    const otherMemberId = await insertMember(pool, { name: "옆집" });
    await addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 1 });
    await addPackageItem(pool, memberId, { productId: "ikea:2", quantity: 1 });
    await addPackageItem(pool, otherMemberId, {
      productId: "daiso:1",
      quantity: 1,
    });

    expect(await clearPackage(pool, memberId)).toBe(2);

    const summary = await getPackage(pool, memberId);
    expect(summary.items).toEqual([]);
    expect(summary.totalAmount).toBe(0);
    expect((await getPackage(pool, otherMemberId)).items.length).toBe(1);
  });
});
