"use server";

import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";

import { pool } from "@/lib/db";
import { createOrder } from "@/lib/orders/order-service";
import { requireMemberId } from "@/lib/require-auth";
import { runAction } from "@/lib/run-action";
import { parseCreateOrderInput } from "@/lib/validation/order-input";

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
