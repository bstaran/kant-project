/**
 * 주문 / 관리자 주문 입력값 검증
 *
 * - 주문서(받는 사람, 연락처, 주소, 선택 상품) 검증
 * - URL 의 주문 id, 상태 필터, 페이지 번호 해석
 */
import { ServiceError } from "@/lib/service-error";
import { isOrderStatus } from "@/lib/order-status";

import type {
  CreateOrderRequest,
  OrderId,
  OrderStatus,
  UpdateOrderStatusRequest,
} from "@/types/order";
import type { ProductId } from "@/types/product";

/**
 * 결제하기 요청 값.
 * 팀 공통 CreateOrderRequest(배송 정보)에, 체크박스로 고른 상품 목록(productIds)을 더했습니다.
 * productIds 를 보내지 않으면(null) 패키지 전체를 주문합니다.
 */
export type CreateOrderInput = CreateOrderRequest & {
  productIds: ProductId[] | null;
};

/**
 * 휴대폰 번호 형식: 010-1234-5678, 01012345678 둘 다 허용
 */
const PHONE_PATTERN = /^01[016789]-?\d{3,4}-?\d{4}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function createValidationError(message: string): ServiceError {
  return new ServiceError({ status: 400, code: "VALIDATION_ERROR", message });
}

/**
 * 필수 글자 입력 검증 공통 함수: 비어 있으면 "OO을(를) 입력해 주세요", 너무 길면 길이 안내.
 * 앞뒤 공백은 잘라서 돌려줍니다. (DB 컬럼 길이 VARCHAR(50) 등에 맞춰 maxLength 지정)
 */
function parseRequiredText({
  value,
  label,
  maxLength,
}: {
  value: unknown;
  label: string;
  maxLength: number;
}): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw createValidationError(`${label}을(를) 입력해 주세요.`);
  }

  const text = value.trim();

  if (text.length > maxLength) {
    throw createValidationError(`${label}은(는) ${maxLength}자 이하로 입력해 주세요.`);
  }

  return text;
}

/**
 * 주문할 상품 id 배열 검증: 생략하면 null(패키지 전체), 보낸다면 1개 이상이어야 하고 중복 id 는 하나로 합칩니다.
 */
function parseProductIds(value: unknown): ProductId[] | null {
  if (value === undefined || value === null) {
    return null;
  }

  if (!Array.isArray(value) || value.length === 0) {
    throw createValidationError("주문할 상품을 하나 이상 선택해 주세요.");
  }

  const productIds = value.map((productId) => {
    if (typeof productId !== "string" || productId.trim() === "") {
      throw createValidationError("상품 정보가 올바르지 않아요.");
    }

    return productId.trim();
  });

  return [...new Set(productIds)];
}

/**
 * 결제하기 입력값 전체 검증: 받는 사람(50자), 연락처(형식), 주소(255자), 상품 목록
 */
export function parseCreateOrderInput(body: unknown): CreateOrderInput {
  if (!isRecord(body)) {
    throw createValidationError("요청 형식이 올바르지 않아요.");
  }

  const receiverPhone = parseRequiredText({
    value: body.receiverPhone,
    label: "연락처",
    maxLength: 20,
  });

  if (!PHONE_PATTERN.test(receiverPhone)) {
    throw createValidationError("연락처는 010-0000-0000 형식으로 입력해 주세요.");
  }

  return {
    productIds: parseProductIds(body.productIds),
    receiverName: parseRequiredText({
      value: body.receiverName,
      label: "받는 사람",
      maxLength: 50,
    }),
    receiverPhone,
    shippingAddress: parseRequiredText({
      value: body.shippingAddress,
      label: "주소",
      maxLength: 255,
    }),
  };
}

// Postgres BIGINT 최댓값. 넘는 값을 SQL 에 넣으면 404 대신 DB 오류가 납니다.
const MAX_BIGINT_ID = BigInt("9223372036854775807");

/**
 * URL 의 [id] 확인. 주문 id 는 BIGINT 라서 팀 규칙대로 문자열로 다룹니다(types/member.ts 참고).
 * 숫자로만 된 문자열이 아니면 어차피 없는 주문이므로 404 로 응답합니다.
 */
export function parseOrderId(value: string): OrderId {
  if (!/^[1-9]\d{0,18}$/.test(value) || BigInt(value) > MAX_BIGINT_ID) {
    throw new ServiceError({
      status: 404,
      code: "ORDER_NOT_FOUND",
      message: "주문을 찾을 수 없어요.",
    });
  }

  return value;
}

/**
 * 관리자 목록의 ?status= 해석: 없거나 ALL 이면 null(전체), 그 외에는 4가지 상태 중 하나여야 합니다.
 */
export function parseOrderStatusFilter(value: string | null): OrderStatus | null {
  if (value === null || value === "" || value === "ALL") {
    return null;
  }

  if (!isOrderStatus(value)) {
    throw createValidationError("주문 상태가 올바르지 않아요.");
  }

  return value;
}

/**
 * 관리자 상태 변경 body 의 status 검증.
 * 팀 공통 UpdateOrderStatusRequest 처럼 PAID(결제완료)로 되돌리는 값은 받지 않습니다.
 */
export function parseOrderStatusInput(body: unknown): UpdateOrderStatusRequest["status"] {
  if (!isRecord(body) || !isOrderStatus(body.status) || body.status === "PAID") {
    throw createValidationError("변경할 주문 상태를 선택해 주세요.");
  }

  return body.status;
}

/**
 * ?page=, ?limit= 같은 숫자 쿼리 해석. 이상한 값이면 기본값, 너무 크면 max 로 자릅니다.
 */
export function parsePositiveInt({
  value,
  fallback,
  max,
}: {
  value: string | null;
  fallback: number;
  max: number;
}): number {
  const parsed = Number(value);

  if (value === null || !Number.isInteger(parsed) || parsed < 1) {
    return fallback;
  }

  return Math.min(parsed, max);
}
