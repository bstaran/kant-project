"use server";

import { revalidatePath } from "next/cache";

import { pool } from "@/lib/db";
import { requireMemberId } from "@/lib/require-auth";
import { deleteReview, saveReview } from "@/lib/reviews/review-service";
import { runAction } from "@/lib/run-action";
import { parseProductId } from "@/lib/validation/package-input";
import { parseSaveReviewInput } from "@/lib/validation/review-input";

async function changeReview(work: (memberId: string) => Promise<void>) {
  const result = await runAction(async () => {
    await work(await requireMemberId());
    return null;
  });

  if (result.ok) {
    // 평점은 홈, 목록, 검색, 상세, 관리자 통계에 모두 나오므로 전체를 갱신합니다.
    revalidatePath("/", "layout");
  }

  return result;
}

export async function saveReviewAction(input: unknown) {
  return changeReview((memberId) =>
    saveReview(pool, memberId, parseSaveReviewInput(input)),
  );
}

export async function deleteReviewAction(productId: unknown) {
  return changeReview((memberId) =>
    deleteReview(pool, memberId, parseProductId(productId)),
  );
}
