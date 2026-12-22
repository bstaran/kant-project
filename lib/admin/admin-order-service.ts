/**
 * 관리자 주문 관리 비즈니스 로직
 *
 * - 주문 목록: 상태 필터 + 페이지 나누기
 * - 주문 상세: 패키지 구성, 수량, 결제 금액
 * - 상태 변경: 결제완료 → 배송중 → 배송완료, 또는 결제완료에서 취소(재고 복구)
 */
import { ApiError } from "@/lib/api-error";
import { withTransaction } from "@/lib/db-types";
import { canChangeOrderStatus, ORDER_STATUS_LABELS } from "@/lib/order-status";
import {
  createOrderNotFoundError,
  findOrderWithItems,
} from "@/lib/orders/order-queries";

import type { DbPool, Queryable } from "@/lib/db-types";
import type { AdminOrderDetail } from "@/types/admin";
import type { PaginatedResult } from "@/types/api";
import type { Member } from "@/types/member";
import type { OrderId, OrderStatus, OrderSummary } from "@/types/order";

// 관리자 목록 한 줄: 팀 공통 OrderSummary 에 주문자(이름)를 붙인 모양 (와이어프레임의 "주문자" 칸)
export type AdminOrderListItem = OrderSummary & {
  member: Pick<Member, "id" | "name">;
};

interface AdminOrderListRow {
  id: string;
  member_id: string;
  member_name: string;
  total_amount: number;
  status: OrderStatus;
  ordered_at: Date;
  total_count: string;
}

/**
 * 관리자 주문 목록 (GET /api/admin/orders)
 * - status 가 null 이면 전체, 아니면 그 상태만 ("$1 IS NULL OR status = $1" 한 줄로 두 경우 처리)
 * - 최신 주문이 위로 오게 정렬, LIMIT/OFFSET 으로 페이지 나누기
 * - COUNT(*) OVER () 로 페이지와 상관없는 전체 개수를 같은 쿼리에서 함께 구함
 */
export async function listAdminOrders(
  db: Queryable,
  {
    status,
    page,
    limit,
  }: { status: OrderStatus | null; page: number; limit: number },
): Promise<PaginatedResult<AdminOrderListItem>> {
  const result = await db.query<AdminOrderListRow>(
    `SELECT o.id, o.member_id, m.name AS member_name, o.total_amount, o.status,
            o.ordered_at, COUNT(*) OVER () AS total_count
       FROM orders o
       JOIN member m ON m.id = o.member_id
      WHERE $1::varchar IS NULL OR o.status = $1::varchar
      ORDER BY o.ordered_at DESC, o.id DESC
      LIMIT $2 OFFSET $3`,
    [status, limit, (page - 1) * limit],
  );

  let totalCount = Number(result.rows[0]?.total_count ?? 0);

  // 범위를 벗어난 페이지는 행이 없어 전체 개수를 따로 셉니다.
  if (result.rows.length === 0 && page > 1) {
    const countResult = await db.query<{ count: string }>(
      `SELECT COUNT(*) AS count FROM orders
        WHERE $1::varchar IS NULL OR status = $1::varchar`,
      [status],
    );
    totalCount = Number(countResult.rows[0].count);
  }

  return {
    items: result.rows.map((row) => ({
      id: String(row.id),
      status: row.status,
      totalAmount: row.total_amount,
      orderedAt: row.ordered_at.toISOString(),
      member: { id: String(row.member_id), name: row.member_name },
    })),
    totalCount,
    page,
    limit,
  };
}

/**
 * 관리자 주문 상세 (GET /api/admin/orders/[id]). 관리자는 모든 회원의 주문을 볼 수 있습니다.
 */
export async function getAdminOrder(
  db: Queryable,
  orderId: OrderId,
): Promise<AdminOrderDetail> {
  const order = await findOrderWithItems(db, orderId);

  if (!order) {
    throw createOrderNotFoundError();
  }

  return order;
}

/**
 * 주문 상태 변경 / 취소 (PATCH /api/admin/orders/[id])
 * 1) 주문 행을 잠그고(FOR UPDATE) 현재 상태 읽기 → 관리자 두 명이 동시에 바꿔도 꼬이지 않음
 * 2) 상태 전이 규칙(lib/order-status.ts)에 맞지 않으면 409
 * 3) 취소면 order_item 수량만큼 상품 재고를 다시 더함
 * 4) 상태 저장 후 바뀐 상세를 돌려줌
 */
export async function changeOrderStatus(
  pool: DbPool,
  orderId: OrderId,
  nextStatus: OrderStatus,
): Promise<AdminOrderDetail> {
  await withTransaction(pool, async (client) => {
    const result = await client.query<{ status: OrderStatus }>(
      "SELECT status FROM orders WHERE id = $1 FOR UPDATE",
      [orderId],
    );
    const order = result.rows[0];

    if (!order) {
      throw createOrderNotFoundError();
    }

    if (!canChangeOrderStatus(order.status, nextStatus)) {
      throw new ApiError({
        status: 409,
        code: "INVALID_STATUS_TRANSITION",
        message: `${ORDER_STATUS_LABELS[order.status]} 상태에서는 ${
          ORDER_STATUS_LABELS[nextStatus]
        }(으)로 바꿀 수 없어요.`,
      });
    }

    if (nextStatus === "CANCELLED") {
      await client.query(
        `UPDATE product p SET stock = p.stock + oi.quantity
           FROM order_item oi
          WHERE oi.order_id = $1 AND oi.product_id = p.id`,
        [orderId],
      );
    }

    await client.query("UPDATE orders SET status = $2 WHERE id = $1", [
      orderId,
      nextStatus,
    ]);
  });

  return getAdminOrder(pool, orderId);
}
