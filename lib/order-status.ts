/**
 * 주문 상태 규칙 모음
 *
 * - 상태 목록과 한글 라벨(결제완료/배송중/배송완료/취소)
 * - 어떤 상태에서 어떤 상태로 바꿀 수 있는지(상태 전이 규칙)
 *
 * 규칙은 여기 한 곳에만 두고, 관리자 API(서버)와 관리자 상세 화면(셀렉트 박스)이 같이 씁니다.
 * 그래서 규칙을 바꿀 때 이 파일만 고치면 됩니다.
 */
import type { OrderStatus } from "@/types/order";

export const ORDER_STATUSES: OrderStatus[] = [
  "PAID",
  "SHIPPING",
  "DELIVERED",
  "CANCELLED",
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PAID: "결제완료",
  SHIPPING: "배송중",
  DELIVERED: "배송완료",
  CANCELLED: "취소",
};

/**
 * 상태 전이 표: 왼쪽 상태에서 바꿀 수 있는 다음 상태 목록.
 * 결제완료 → 배송중 → 배송완료 순서로만 바뀌고, 취소는 배송 전(결제완료)에만 가능합니다.
 * 배송완료/취소는 최종 상태라 더 바꿀 수 없습니다.
 */
const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  PAID: ["SHIPPING", "CANCELLED"],
  SHIPPING: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

/**
 * 외부에서 들어온 값이 4가지 주문 상태 중 하나인지 확인합니다. (타입 가드: true 면 TypeScript 가 OrderStatus 로 인식)
 */
export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    ORDER_STATUSES.some((status) => status === value)
  );
}

/**
 * 현재 상태에서 바꿀 수 있는 상태 목록. 관리자 상세 화면의 셀렉트 박스 옵션으로 씁니다.
 */
export function getNextOrderStatuses(status: OrderStatus): OrderStatus[] {
  return NEXT_STATUSES[status];
}

/**
 * current → next 변경이 허용되는지 true/false 로 알려 줍니다. 관리자 API 가 변경 전에 확인합니다.
 */
export function canChangeOrderStatus(
  current: OrderStatus,
  next: OrderStatus,
): boolean {
  return NEXT_STATUSES[current].includes(next);
}
