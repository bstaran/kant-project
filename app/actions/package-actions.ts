"use server";

import { revalidatePath } from "next/cache";

import { pool } from "@/lib/db";
import {
  addPackageItem,
  clearPackage,
  removePackageItem,
  updatePackageItemQuantity,
  updateTargetBudget,
} from "@/lib/package/package-service";
import { requireMemberId } from "@/lib/require-auth";
import { runAction } from "@/lib/run-action";
import {
  parseAddPackageItemInput,
  parseProductId,
  parseQuantityInput,
  parseTargetBudgetInput,
} from "@/lib/validation/package-input";

// NOTE: Server Action 의 인자는 누구나 조작할 수 있어 항상 로그인과 입력값을 확인합니다.
async function changePackage<Data>(work: (memberId: string) => Promise<Data>) {
  const result = await runAction(async () => work(await requireMemberId()));

  if (result.ok) {
    // 헤더의 담은 개수와 장바구니 화면을 함께 갱신합니다.
    revalidatePath("/", "layout");
  }

  return result;
}

export async function addPackageItemAction(input: unknown) {
  return changePackage((memberId) =>
    addPackageItem(pool, memberId, parseAddPackageItemInput(input)),
  );
}

export async function updateQuantityAction(productId: unknown, quantity: unknown) {
  return changePackage((memberId) =>
    updatePackageItemQuantity(pool, memberId, {
      productId: parseProductId(productId),
      quantity: parseQuantityInput({ quantity }),
    }),
  );
}

export async function removePackageItemAction(productId: unknown) {
  return changePackage((memberId) =>
    removePackageItem(pool, memberId, parseProductId(productId)),
  );
}

export async function clearPackageAction() {
  return changePackage((memberId) => clearPackage(pool, memberId));
}

export async function updateTargetBudgetAction(targetBudget: unknown) {
  return changePackage((memberId) =>
    updateTargetBudget(pool, memberId, parseTargetBudgetInput({ targetBudget })),
  );
}
