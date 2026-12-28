/**
 * 리뷰 입력값 검증
 */
import { ServiceError } from "@/lib/service-error";
import { parseProductId } from "@/lib/validation/package-input";

import type { SearchParamsInput } from "@/lib/validation/product-input";
import type { ReviewRating, SaveReviewRequest } from "@/types/review";

export const MAX_REVIEW_LENGTH = 500;
export const REVIEW_RATINGS: ReviewRating[] = [5, 4, 3, 2, 1];

const MAX_REVIEW_PAGE = 10_000;

function createValidationError(message: string): ServiceError {
  return new ServiceError({ status: 400, code: "VALIDATION_ERROR", message });
}

function parseRating(value: unknown): ReviewRating {
  const rating = REVIEW_RATINGS.find((item) => item === value);

  if (rating === undefined) {
    throw createValidationError("별점을 1~5점 중에서 선택해 주세요.");
  }

  return rating;
}

function parseContent(value: unknown): string {
  const content = typeof value === "string" ? value.trim() : "";

  if (content === "") {
    throw createValidationError("리뷰 내용을 입력해 주세요.");
  }

  if (content.length > MAX_REVIEW_LENGTH) {
    throw createValidationError(`리뷰는 ${MAX_REVIEW_LENGTH}자까지 쓸 수 있어요.`);
  }

  return content;
}

export function parseSaveReviewInput(input: unknown): SaveReviewRequest {
  if (typeof input !== "object" || input === null) {
    throw createValidationError("요청 형식이 올바르지 않아요.");
  }

  const { productId, rating, content } = input as Record<string, unknown>;

  return {
    productId: parseProductId(productId),
    rating: parseRating(rating),
    content: parseContent(content),
  };
}

// 주소는 사용자가 직접 고칠 수 있어 이상한 값은 오류 대신 1페이지로 처리합니다.
export function parseReviewPage(params: SearchParamsInput): number {
  const page = Number(params.page);
  return Number.isInteger(page) && page >= 1 ? Math.min(page, MAX_REVIEW_PAGE) : 1;
}
