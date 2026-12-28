"use server";

import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { pool } from "@/lib/db";
import { withTransaction } from "@/lib/db-types";
import { createOrder } from "@/lib/orders/order-service";
import { requireMemberId } from "@/lib/require-auth";
import { runAction } from "@/lib/run-action";
import { parseCreateOrderInput } from "@/lib/validation/order-input";
import type { OrderStatus } from "@/types/order";

// 모의 결제: 성공하면 완료 화면으로 보내고, 실패하면 이유를 돌려줍니다.
export async function createOrderAction(input: unknown) {
  const result = await runAction(async () =>
    createOrder(pool, await requireMemberId(), parseCreateOrderInput(input)),
  );

  if (!result.ok) {
    return result;
  }

  revalidatePath("/", "layout");
  // replace: 뒤로 가기로 주문서에 돌아와 다시 결제하는 일을 줄입니다.
  redirect(`/checkout/complete?orderId=${result.data.id}`, RedirectType.replace);
}


export type CancelOrderState = {
  error: string | null;
  success: boolean;
};

// 결제완료 상태 주문 취소 (재고 복구 포함)
export async function cancelMyOrderAction(
  _prevState: CancelOrderState,
  formData: FormData,
): Promise<CancelOrderState> {
  const user = await requireUser("/mypage/orders");
  const orderId = String(formData.get("orderId") ?? "").trim();

  if (!orderId) {
    return { error: "잘못된 주문 정보입니다.", success: false };
  }

  try {
    await withTransaction(pool, async (client) => {
      const result = await client.query<{ status: OrderStatus; member_id: string }>(
        `SELECT status, member_id
           FROM orders
          WHERE id = $1
          FOR UPDATE`,
        [orderId],
      );

      const order = result.rows[0];
      if (!order || String(order.member_id) !== String(user.id)) {
        throw new Error("NOT_FOUND");
      }

      if (order.status !== "PAID") {
        throw new Error("NOT_CANCELLABLE");
      }

      await client.query(
        `UPDATE product p
            SET stock = p.stock + oi.quantity
           FROM order_item oi
          WHERE oi.order_id = $1 AND oi.product_id = p.id`,
        [orderId],
      );

      await client.query(
        `UPDATE orders
            SET status = 'CANCELLED'
          WHERE id = $1`,
        [orderId],
      );
    });
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return { error: "해당 주문을 찾을 수 없습니다.", success: false };
    }
    if (err instanceof Error && err.message === "NOT_CANCELLABLE") {
      return {
        error: "결제완료 상태의 주문만 취소할 수 있습니다.",
        success: false,
      };
    }
    console.error("주문 취소 실패:", err);
    return { error: "주문 취소에 실패했습니다.", success: false };
  }

  revalidatePath("/mypage/orders");
  revalidatePath(`/mypage/orders/${orderId}`);
  return { error: null, success: true };
}