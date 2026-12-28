"use client";

/**
 * 관리자 주문 상세 화면 본체 (와이어프레임 14페이지)
 *
 * - 주문 정보, 배송 정보, 패키지 구성(상품/가격/수량/금액), 결제 금액
 * - 주문 상태 변경: 현재 상태에서 갈 수 있는 상태만 셀렉트 박스에 보여 줍니다.
 *   (규칙은 lib/order-status.ts 의 getNextOrderStatuses)
 * - 취소를 고르면 확인창을 띄우고, 서버에서 재고를 복구합니다.
 * - 주문 데이터는 상세 페이지(서버)가 DB 에서 읽어 넘기고, 상태 변경은 Server Action 입니다.
 */
import Link from "next/link";
import { useState } from "react";

import { changeOrderStatusAction } from "@/app/actions/admin-order-actions";
import Button from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import { formatDate, formatOrderNumber } from "@/lib/format-order";
import { getNextOrderStatuses, ORDER_STATUS_LABELS } from "@/lib/order-status";

import type { ReactNode } from "react";
import type { AdminOrderDetail } from "@/types/admin";
import type { OrderStatus } from "@/types/order";

export default function AdminOrderDetail({ order }: { order: AdminOrderDetail }) {
  const [nextStatus, setNextStatus] = useState<OrderStatus | "">("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  /**
   * 상태 저장: 취소는 되돌릴 수 없어서 확인창을 띄우고, 성공하면 서버가 최신 주문으로 화면을 다시 그립니다.
   */
  async function handleStatusSave() {
    if (!nextStatus) {
      return;
    }

    if (
      nextStatus === "CANCELLED" &&
      !window.confirm("주문을 취소할까요? 재고가 복구돼요.")
    ) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const result = await changeOrderStatusAction(order.id, nextStatus);
      // 실패해도 다른 관리자가 먼저 바꾼 경우일 수 있어, 옛 상태 기준으로 고른 값은 비웁니다.
      setNextStatus("");
      if (result.ok) {
        setSuccessMessage(`주문을 "${ORDER_STATUS_LABELS[nextStatus]}" 상태로 바꿨어요.`);
      } else {
        setErrorMessage(result.message);
      }
    } catch {
      setErrorMessage("요청을 처리하지 못했어요.");
    } finally {
      setIsSaving(false);
    }
  }

  const nextStatuses = getNextOrderStatuses(order.status);
  const infoRows: [string, ReactNode][] = [
    ["주문번호", formatOrderNumber(order.id)],
    ["주문일", formatDate(order.orderedAt)],
    ["주문자", `${order.member.name} (${order.member.email})`],
    ["목표 예산", order.targetBudget === null ? "-" : formatPrice(order.targetBudget)],
    ["받는 사람", order.receiverName],
    ["연락처", order.receiverPhone],
    ["주소", order.shippingAddress],
    ["현재 상태", <OrderStatusBadge key="status" status={order.status} />],
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">관리자 주문 상세</h1>
        <Link
          href="/admin/orders"
          className="rounded border border-gray-400 px-4 py-2 text-sm hover:bg-gray-100"
        >
          목록으로
        </Link>
      </div>

      <dl className="mt-6 grid lg:grid-cols-2 gap-x-8 gap-y-3 rounded-md border border-gray-300 p-5 text-sm">
        {infoRows.map(([label, value]) => (
          <div key={label} className="flex gap-4">
            <dt className="w-20 shrink-0 text-gray-600">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mb-3 mt-8 text-lg font-semibold">패키지 구성</h2>
      <div className="overflow-x-auto">
        <table className="order-lines w-full border border-gray-300 text-sm">
          <thead className="bg-gray-100 text-left text-gray-900">
            <tr>
              <th className="p-3">상품</th>
              <th className="p-3">가격</th>
              <th className="p-3">수량</th>
              <th className="p-3">금액</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.productId} className="border-t border-gray-200">
                <td className="p-3">{item.productName}</td>
                <td className="p-3">{formatPrice(item.price)}</td>
                <td className="p-3">{item.quantity}</td>
                <td className="p-3">{formatPrice(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-gray-300 bg-gray-50 font-semibold">
              <td className="p-3" colSpan={3}>
                결제 금액
              </td>
              <td className="p-3">{formatPrice(order.totalAmount)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <h2 className="mb-3 mt-8 text-lg font-semibold">주문 상태 변경</h2>
      {nextStatuses.length === 0 ? (
        <p className="text-sm text-gray-600">더 바꿀 수 있는 상태가 없어요.</p>
      ) : (
        <div className="flex items-center gap-3">
          <select
            aria-label="변경할 상태"
            value={nextStatus}
            onChange={(event) => setNextStatus(event.target.value as OrderStatus | "")}
            className="rounded border border-gray-400 bg-white px-3 py-2 text-sm text-gray-900"
          >
            <option value="">상태 선택</option>
            {nextStatuses.map((status) => (
              <option key={status} value={status}>
                {ORDER_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
          <Button
            onClick={handleStatusSave}
            variant="secondary"
            size="sm"
            disabled={!nextStatus}
            busy={isSaving}
          >
            {isSaving ? "저장 중..." : "상태 저장"}
          </Button>
        </div>
      )}
      <p className="mt-2 text-xs text-gray-600">
        결제완료 → 배송중 → 배송완료 순서, 또는 결제완료 상태에서 취소
      </p>

      {successMessage && (
        <p role="status" className="mt-4 text-sm text-green-700">
          {successMessage}
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
