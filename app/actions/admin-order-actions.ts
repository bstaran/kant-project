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

  if (result.ok) {
    revalidatePath("/admin/orders", "layout");
  }

  return result;
}
