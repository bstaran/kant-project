"use server";

import { revalidatePath } from "next/cache";

import { pool } from "@/lib/db";
import { requireAdminId } from "@/lib/require-auth";

export async function toggleMemberStatusAction(formData: FormData) {
  await requireAdminId();

  const memberId = String(formData.get("memberId") ?? "").trim();
  const nextStatus = String(formData.get("nextStatus") ?? "").trim();

  if (!memberId || (nextStatus !== "ACTIVE" && nextStatus !== "WITHDRAWN")) {
    return;
  }

  await pool.query(
    `UPDATE member
        SET status = $1
      WHERE id = $2`,
    [nextStatus, memberId],
  );

  revalidatePath("/admin/members");
  revalidatePath(`/admin/members/${memberId}`);
}