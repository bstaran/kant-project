/**
 * 자취 패키지 API 입력값 검증
 *
 * 요청 본문(body)은 사용자가 마음대로 보낼 수 있으므로 타입이 unknown 입니다.
 * 여기서 하나씩 확인해서 올바른 값이면 정리된 값을 돌려주고,
 * 틀리면 400(VALIDATION_ERROR) ApiError 를 던집니다.
 *
 * 검증 로직을 라우트 밖으로 뺀 이유: DB 없이도 단위 테스트를 할 수 있게 하려고요.
 */
import { ApiError } from "@/lib/api-error";

import type { ProductId } from "@/types/product";

// 검증을 통과한 담기/수량 변경 값 (팀 공통 AddPackageItemRequest 에서 quantity 를 필수로 채운 모양)
export type PackageItemInput = {
  productId: ProductId;
  quantity: number;
};

/**
 * 한 상품을 담을 수 있는 최대 수량, 목표 예산 최댓값(1억 원)
 */
export const MAX_ITEM_QUANTITY = 99;
export const MAX_TARGET_BUDGET = 100_000_000;

/**
 * body 가 { ... } 형태의 객체인지 확인 (배열, null, 문자열이면 false)
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function createValidationError(message: string): ApiError {
  return new ApiError({ status: 400, code: "VALIDATION_ERROR", message });
}

/**
 * 수량 검증: 1 이상 99 이하의 정수만 통과. "2"(문자열)나 1.5 는 거절합니다.
 */
export function parseQuantity(value: unknown): number {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > MAX_ITEM_QUANTITY
  ) {
    throw createValidationError(
      `수량은 1~${MAX_ITEM_QUANTITY} 사이의 정수로 입력해 주세요.`,
    );
  }

  return value;
}

/**
 * 상품 id 검증: 빈 문자열이 아닌 문자열만 통과하고 앞뒤 공백을 제거합니다.
 */
export function parseProductId(value: unknown): ProductId {
  if (typeof value !== "string" || value.trim() === "") {
    throw createValidationError("상품을 선택해 주세요.");
  }

  return value.trim();
}

/**
 * POST /api/package (담기) body 검증. 수량을 보내지 않으면 1개로 처리합니다.
 */
export function parseAddPackageItemInput(body: unknown): PackageItemInput {
  if (!isRecord(body)) {
    throw createValidationError("요청 형식이 올바르지 않아요.");
  }

  return {
    productId: parseProductId(body.productId),
    // 수량을 보내지 않으면 1개를 담습니다.
    quantity: parseQuantity(body.quantity ?? 1),
  };
}

/**
 * PATCH /api/package/[itemId] (수량 변경) body 검증
 */
export function parseQuantityInput(body: unknown): number {
  if (!isRecord(body)) {
    throw createValidationError("요청 형식이 올바르지 않아요.");
  }

  return parseQuantity(body.quantity);
}

/**
 * PATCH /api/package (목표 예산) body 검증.
 * 0 이상 1억 이하 정수 또는 null(예산 지우기)만 통과합니다.
 */
export function parseTargetBudgetInput(body: unknown): number | null {
  if (!isRecord(body) || !("targetBudget" in body)) {
    throw createValidationError("목표 예산을 입력해 주세요.");
  }

  const { targetBudget } = body;

  if (targetBudget === null) {
    return null;
  }

  if (
    typeof targetBudget !== "number" ||
    !Number.isInteger(targetBudget) ||
    targetBudget < 0 ||
    targetBudget > MAX_TARGET_BUDGET
  ) {
    throw createValidationError(
      "목표 예산은 0원 이상 1억 원 이하의 정수로 입력해 주세요.",
    );
  }

  return targetBudget;
}
