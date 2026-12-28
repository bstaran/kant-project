/**
 * 주문 / 모의 결제 기능 테스트 (실제 Postgres 사용)
 *
 * 선택 상품만 주문, 재고 차감, 재고 부족 시 실패(아무것도 안 바뀜),
 * 동시에 두 번 결제해도 주문 1건만 생기는지 등을 확인합니다.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createOrder, getMemberOrder } from "@/lib/orders/order-service";
import { addPackageItem, getPackage } from "@/lib/package/package-service";

import type { CreateOrderInput } from "@/lib/validation/order-input";

import {
  createTestPool,
  getStock,
  hasTestDatabase,
  insertMember,
  insertProduct,
  resetDatabase,
} from "./helpers/test-db";

const pool = createTestPool();

const SHIPPING = {
  receiverName: "송현우",
  receiverPhone: "010-1234-5678",
  shippingAddress: "서울시 어딘가 101호",
};

function createInput(productIds: string[] | null): CreateOrderInput {
  return { productIds, ...SHIPPING };
}

describe.skipIf(!hasTestDatabase)("주문 및 모의 결제 서비스", () => {
  let memberId: string;

  beforeEach(async () => {
    await resetDatabase(pool);
    memberId = await insertMember(pool, { targetBudget: 100000 });
    await insertProduct(pool, { id: "daiso:1", name: "수납 박스", price: 5000, stock: 10 });
    await insertProduct(pool, { id: "ikea:2", name: "스탠드", price: 12900, stock: 1 });
    await insertProduct(pool, { id: "daiso:3", name: "칸막이", price: 2000, stock: 5 });
    await addPackageItem(pool, memberId, { productId: "daiso:1", quantity: 3 });
    await addPackageItem(pool, memberId, { productId: "ikea:2", quantity: 1 });
    await addPackageItem(pool, memberId, { productId: "daiso:3", quantity: 2 });
  });

  afterAll(async () => {
    await pool.end();
  });

  it("선택한 상품만 주문 1건으로 만들고 그 상품만 패키지에서 뺀다", async () => {
    const order = await createOrder(pool, memberId, createInput(["daiso:1", "ikea:2"]));

    expect(order.status).toBe("PAID");
    expect(order.totalAmount).toBe(5000 * 3 + 12900);
    expect(order.targetBudget).toBe(100000);
    expect(order.items).toHaveLength(2);
    expect(order.receiverName).toBe("송현우");

    const remaining = await getPackage(pool, memberId);
    expect(remaining.items.map((item) => item.product.id)).toEqual(["daiso:3"]);

    const ordersCount = await pool.query("SELECT id FROM orders");
    expect(ordersCount.rowCount).toBe(1);
  });

  it("주문 수량만큼 재고를 차감한다", async () => {
    await createOrder(pool, memberId, createInput(["daiso:1", "ikea:2"]));

    expect(await getStock(pool, "daiso:1")).toBe(7);
    expect(await getStock(pool, "ikea:2")).toBe(0);
  });

  it("주문 당시 가격을 저장해 이후 가격이 바뀌어도 금액이 유지된다", async () => {
    const order = await createOrder(pool, memberId, createInput(["daiso:1"]));
    await pool.query("UPDATE product SET price = 9999 WHERE id = 'daiso:1'");

    const saved = await getMemberOrder(pool, memberId, order.id);
    expect(saved.items[0].price).toBe(5000);
    expect(saved.totalAmount).toBe(15000);
  });

  it("재고가 부족하면 주문을 만들지 않고 아무것도 바꾸지 않는다", async () => {
    await pool.query("UPDATE product SET stock = 2 WHERE id = 'daiso:1'");

    await expect(
      createOrder(pool, memberId, createInput(["daiso:1", "ikea:2"])),
    ).rejects.toMatchObject({
      status: 409,
      code: "OUT_OF_STOCK",
      message: expect.stringContaining("수납 박스 (남은 재고 2개)"),
      details: [{ productId: "daiso:1", requested: 3, available: 2 }],
    });

    expect(await getStock(pool, "daiso:1")).toBe(2);
    expect(await getStock(pool, "ikea:2")).toBe(1);
    expect((await pool.query("SELECT id FROM orders")).rowCount).toBe(0);
    expect((await getPackage(pool, memberId)).items.length).toBe(3);
  });

  it("품절로 바뀐 상품은 주문할 수 없다", async () => {
    await pool.query("UPDATE product SET sale_status = 'SOLD_OUT' WHERE id = 'daiso:3'");

    await expect(
      createOrder(pool, memberId, createInput(["daiso:3"])),
    ).rejects.toMatchObject({
      code: "OUT_OF_STOCK",
      message: expect.stringContaining("칸막이 (품절)"),
    });
    expect((await pool.query("SELECT id FROM orders")).rowCount).toBe(0);
  });

  it("상품을 고르지 않으면(productIds 없음) 패키지 전체를 주문한다", async () => {
    const order = await createOrder(pool, memberId, createInput(null));

    expect(order.items).toHaveLength(3);
    expect(order.totalAmount).toBe(5000 * 3 + 12900 + 2000 * 2);
    expect((await getPackage(pool, memberId)).items).toEqual([]);
  });

  it("빈 패키지로는 주문할 수 없다", async () => {
    await pool.query("DELETE FROM package");

    await expect(
      createOrder(pool, memberId, createInput(null)),
    ).rejects.toMatchObject({ status: 409, code: "PACKAGE_EMPTY" });
  });

  it("패키지에 없는 상품이 섞이면 주문하지 않는다", async () => {
    await expect(
      createOrder(pool, memberId, createInput(["daiso:1", "none"])),
    ).rejects.toMatchObject({ status: 409, code: "PACKAGE_CHANGED" });
  });

  it("같은 주문을 동시에 두 번 보내도 주문은 1건만 생긴다", async () => {
    const results = await Promise.allSettled([
      createOrder(pool, memberId, createInput(["daiso:1"])),
      createOrder(pool, memberId, createInput(["daiso:1"])),
    ]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect((await pool.query("SELECT id FROM orders")).rowCount).toBe(1);
    expect(await getStock(pool, "daiso:1")).toBe(7);
  });

  it("마지막 재고 1개를 두 회원이 동시에 주문하면 한 명만 성공한다", async () => {
    const otherMemberId = await insertMember(pool, { name: "옆집" });
    await addPackageItem(pool, otherMemberId, { productId: "ikea:2", quantity: 1 });

    const results = await Promise.allSettled([
      createOrder(pool, memberId, createInput(["ikea:2"])),
      createOrder(pool, otherMemberId, createInput(["ikea:2"])),
    ]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(await getStock(pool, "ikea:2")).toBe(0);
  });

  it("다른 회원의 주문은 조회할 수 없다", async () => {
    const order = await createOrder(pool, memberId, createInput(["daiso:1"]));
    const otherMemberId = await insertMember(pool, { name: "옆집" });

    expect(order.id).toEqual(expect.any(String));
    await expect(
      getMemberOrder(pool, otherMemberId, order.id),
    ).rejects.toMatchObject({ status: 404 });
    await expect(getMemberOrder(pool, memberId, order.id)).resolves.toMatchObject({
      id: order.id,
      items: [{ productId: "daiso:1", productName: "수납 박스", price: 5000, quantity: 3 }],
    });
  });
});
