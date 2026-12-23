/**
 * 주문 조회 공통 쿼리
 *
 * 주문 완료 화면(회원)과 관리자 주문 상세 화면이 같은 데이터를 쓰기 때문에
 * "주문 1건 + 구성 상품 목록 + 주문자"를 읽는 쿼리를 여기 한 곳에 모았습니다.
 * 돌려주는 모양은 팀 공통 타입 AdminOrderDetail(types/admin.ts)입니다.
 */
import { ServiceError } from "@/lib/service-error";

import type { Queryable } from "@/lib/db-types";
import type { AdminOrderDetail } from "@/types/admin";
import type { OrderDetail, OrderId, OrderItem, OrderStatus } from "@/types/order";

interface OrderRow {
  id: string;
  member_id: string;
  member_name: string;
  member_email: string;
  target_budget: number | null;
  total_amount: number;
  status: OrderStatus;
  receiver_name: string;
  receiver_phone: string;
  shipping_address: string;
  ordered_at: Date;
}

interface OrderItemRow {
  product_id: string;
  product_name: string;
  price: number;
  quantity: number;
}

/**
 * 주문이 없거나 볼 권한이 없을 때 쓰는 404 오류
 */
export function createOrderNotFoundError(): ServiceError {
  return new ServiceError({
    status: 404,
    code: "ORDER_NOT_FOUND",
    message: "주문을 찾을 수 없어요.",
  });
}

/**
 * order_item 행 → 팀 공통 OrderItem.
 * 가격은 product 의 현재 가격이 아니라 "주문 당시 가격"(order_item.price)을 씁니다.
 */
function toOrderItem(row: OrderItemRow): OrderItem {
  return {
    productId: row.product_id,
    productName: row.product_name,
    price: row.price,
    quantity: row.quantity,
  };
}

/**
 * 관리자용 상세에서 주문자 정보를 뺀 회원용 주문 상세(OrderDetail)를 만듭니다.
 */
export function toOrderDetail(order: AdminOrderDetail): OrderDetail {
  const { member: _member, ...orderDetail } = order;
  void _member;
  return orderDetail;
}

/**
 * 주문 1건 + 구성 상품 목록 조회. 없으면 null.
 * - orders 와 member 를 JOIN 해서 주문자 이름/이메일까지 읽음
 * - order_item 과 product 를 JOIN 해서 상품명을 붙임
 * - BIGINT 컬럼(id, member_id)은 pg 가 문자열로 주고, 팀 규칙도 문자열이라 그대로 씀
 */
export async function findOrderWithItems(
  db: Queryable,
  orderId: OrderId,
): Promise<AdminOrderDetail | null> {
  const orderResult = await db.query<OrderRow>(
    `SELECT o.id, o.member_id, m.name AS member_name, m.email AS member_email,
            o.target_budget, o.total_amount, o.status, o.receiver_name,
            o.receiver_phone, o.shipping_address, o.ordered_at
       FROM orders o
       JOIN member m ON m.id = o.member_id
      WHERE o.id = $1`,
    [orderId],
  );
  const order = orderResult.rows[0];

  if (!order) {
    return null;
  }

  const itemResult = await db.query<OrderItemRow>(
    `SELECT oi.product_id, p.name AS product_name, oi.price, oi.quantity
       FROM order_item oi
       JOIN product p ON p.id = oi.product_id
      WHERE oi.order_id = $1
      ORDER BY p.name, oi.product_id`,
    [orderId],
  );

  return {
    id: String(order.id),
    status: order.status,
    totalAmount: order.total_amount,
    orderedAt: order.ordered_at.toISOString(),
    receiverName: order.receiver_name,
    receiverPhone: order.receiver_phone,
    shippingAddress: order.shipping_address,
    targetBudget: order.target_budget,
    items: itemResult.rows.map(toOrderItem),
    member: {
      id: String(order.member_id),
      name: order.member_name,
      email: order.member_email,
    },
  };
}
