import { ORDER_STATUS_LABELS } from "@/lib/order-status";

import type { OrderStatus } from "@/types/order";

// 목록에서 처리할 주문이 눈에 띄도록 상태마다 색을 다르게 둡니다.
const STATUS_CLASS_NAMES: Record<OrderStatus, string> = {
  PAID: "border-amber-300 bg-amber-50 text-amber-800",
  SHIPPING: "border-blue-300 bg-blue-50 text-blue-800",
  DELIVERED: "border-green-300 bg-green-50 text-green-800",
  CANCELLED: "border-gray-300 bg-gray-100 text-gray-600",
};

/**
 * 주문 상태 배지 (관리자 주문 목록과 상세에서 같이 사용)
 */
export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${STATUS_CLASS_NAMES[status]}`}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
