"use server";

import { revalidatePath } from "next/cache";

import { changeOrderStatus } from "@/lib/admin/admin-order-service";
import { pool } from "@/lib/db";
import { requireAdminId } from "@/lib/require-auth";
import { runAction } from "@/lib/run-action";
import {
  parseOrderId,
  parseOrderStatusInput,
} from "@/lib/validation/order-input";

export async function changeOrderStatusAction(orderId: unknown, status: unknown) {
  const result = await runAction(async () => {
    await requireAdminId();
    await changeOrderStatus(
      pool,
      parseOrderId(String(orderId)),
      parseOrderStatusInput({ status }),
    );
    return null;
  });

  // 409 는 다른 관리자가 먼저 상태를 바꾼 경우라, 화면도 최신 상태로 다시 그립니다.
  if (result.ok || result.status === 409) {
    revalidatePath("/admin/orders", "layout");
  }

  return result;
}
