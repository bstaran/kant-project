"use server";

import { revalidatePath } from "next/cache";

import { pool } from "@/lib/db";
import { requireMemberId } from "@/lib/require-auth";
import { runAction } from "@/lib/run-action";
import { parseWishlistInput } from "@/lib/validation/wishlist-input";
import { setWishlistItem } from "@/lib/wishlist/wishlist-service";

export async function setWishlistAction(productId: unknown, isWished: unknown) {
  const result = await runAction(async () => {
    const memberId = await requireMemberId();
    await setWishlistItem(pool, memberId, parseWishlistInput(productId, isWished));
    return null;
  });

  if (result.ok) {
    // 찜 상태는 쇼핑몰 레이아웃에서 읽으므로 레이아웃부터 갱신합니다.
    revalidatePath("/", "layout");
  }

  return result;
}
