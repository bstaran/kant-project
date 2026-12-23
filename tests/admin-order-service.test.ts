/**
 * 관리자 주문 관리 기능 테스트 (실제 Postgres 사용)
 *
 * 상태 필터, 페이지 나누기, 상세 조회, 상태 전이 순서, 취소 시 재고 복구를 확인합니다.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import {
  changeOrderStatus,
  getAdminOrder,
  listAdminOrders,
} from "@/lib/admin/admin-order-service";
import { createOrder } from "@/lib/orders/order-service";
import { addPackageItem } from "@/lib/package/package-service";

import {
  createTestPool,
  getStock,
  hasTestDatabase,
  insertMember,
  insertProduct,
  resetDatabase,
} from "./helpers/test-db";

const pool = createTestPool();

describe.skipIf(!hasTestDatabase)("관리자 주문 관리 서비스", () => {
  let orderIds: string[];

  async function placeOrder(memberId: string, quantity: number): Promise<string> {
    await addPackageItem(pool, memberId, { productId: "daiso:1", quantity });
    const order = await createOrder(pool, memberId, {
      productIds: ["daiso:1"],
      receiverName: "받는 사람",
      receiverPhone: "01012345678",
      shippingAddress: "주소",
    });
    return order.id;
  }

  beforeEach(async () => {
    await resetDatabase(pool);
    await insertProduct(pool, { id: "daiso:1", price: 5000, stock: 20 });
    const memberId = await insertMember(pool, { name: "김자취" });
    orderIds = [
      await placeOrder(memberId, 1),
      await placeOrder(memberId, 2),
      await placeOrder(memberId, 3),
    ];
  });

  afterAll(async () => {
    await pool.end();
  });

  it("전체 주문을 최신순으로 보여 준다", async () => {
    const list = await listAdminOrders(pool, { status: null, page: 1, limit: 10 });

    expect(list.totalCount).toBe(3);
    expect(list.items.map((order) => order.id)).toEqual([...orderIds].reverse());
    expect(list.items[0]).toMatchObject({ member: { name: "김자취" }, status: "PAID" });
  });

  it("상태로 필터링하고 페이지를 나눈다", async () => {
    await changeOrderStatus(pool, orderIds[0], "SHIPPING");

    const shipping = await listAdminOrders(pool, {
      status: "SHIPPING",
      page: 1,
      limit: 10,
    });
    expect(shipping.items.map((order) => order.id)).toEqual([orderIds[0]]);

    const paidPage2 = await listAdminOrders(pool, { status: "PAID", page: 2, limit: 1 });
    expect(paidPage2.totalCount).toBe(2);
    expect(paidPage2.items).toHaveLength(1);

    const emptyPage = await listAdminOrders(pool, { status: "PAID", page: 9, limit: 1 });
    expect(emptyPage.items).toEqual([]);
    expect(emptyPage.totalCount).toBe(2);
  });

  it("주문 상세에 패키지 구성, 수량, 결제 금액이 있다", async () => {
    const order = await getAdminOrder(pool, orderIds[1]);

    expect(order).toMatchObject({
      member: { name: "김자취" },
      totalAmount: 10000,
      items: [{ productId: "daiso:1", price: 5000, quantity: 2 }],
    });
    await expect(getAdminOrder(pool, "9999")).rejects.toMatchObject({ status: 404 });
  });

  it("결제완료 → 배송중 → 배송완료 순서로만 바뀐다", async () => {
    const orderId = orderIds[0];

    await expect(
      changeOrderStatus(pool, orderId, "DELIVERED"),
    ).rejects.toMatchObject({ status: 409, code: "INVALID_STATUS_TRANSITION" });

    expect((await changeOrderStatus(pool, orderId, "SHIPPING")).status).toBe("SHIPPING");
    expect((await changeOrderStatus(pool, orderId, "DELIVERED")).status).toBe("DELIVERED");

    await expect(
      changeOrderStatus(pool, orderId, "CANCELLED"),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("결제완료 주문을 취소하면 재고가 돌아온다", async () => {
    expect(await getStock(pool, "daiso:1")).toBe(14);

    const cancelled = await changeOrderStatus(pool, orderIds[2], "CANCELLED");

    expect(cancelled.status).toBe("CANCELLED");
    expect(await getStock(pool, "daiso:1")).toBe(17);
  });

  it("배송중 주문은 취소할 수 없다", async () => {
    await changeOrderStatus(pool, orderIds[0], "SHIPPING");

    await expect(
      changeOrderStatus(pool, orderIds[0], "CANCELLED"),
    ).rejects.toMatchObject({ status: 409 });
    expect(await getStock(pool, "daiso:1")).toBe(14);
  });
});
