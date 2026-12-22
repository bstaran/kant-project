"use client";

/**
 * 관리자 주문 상세 화면 본체 (와이어프레임 14페이지)
 *
 * - 주문 정보, 배송 정보, 패키지 구성(상품/가격/수량/금액), 결제 금액
 * - 주문 상태 변경: 현재 상태에서 갈 수 있는 상태만 셀렉트 박스에 보여 줍니다.
 *   (규칙은 lib/order-status.ts 의 getNextOrderStatuses)
 * - 취소를 고르면 확인창을 띄우고, 서버에서 재고를 복구합니다.
 */
import Link from "next/link";
import { useEffect, useState } from "react";

import { getErrorMessage, requestJson } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { formatDate, formatOrderNumber } from "@/lib/format-order";
import { getNextOrderStatuses, ORDER_STATUS_LABELS } from "@/lib/order-status";

import type { AdminOrderDetail } from "@/types/admin";
import type { OrderStatus } from "@/types/order";

interface AdminOrderDetailProps {
  orderId: string;
}

export default function AdminOrderDetail({ orderId }: AdminOrderDetailProps) {
  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus | "">("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const orderUrl = `/api/admin/orders/${encodeURIComponent(orderId)}`;

  useEffect(() => {
    async function loadOrder() {
      try {
        setOrder(await requestJson<AdminOrderDetail>(orderUrl));
      } catch (error) {
        setErrorMessage(getErrorMessage(error));
      }
    }

    loadOrder();
  }, [orderUrl]);

  /**
   * 상태 저장: 취소는 되돌릴 수 없어서 확인창을 띄우고, 성공하면 서버가 준 최신 주문으로 화면을 바꿉니다.
   */
  async function handleStatusSave() {
    if (!nextStatus) {
      return;
    }

    if (nextStatus === "CANCELLED" && !window.confirm("주문을 취소할까요? 재고가 복구돼요.")) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      setOrder(
        await requestJson<AdminOrderDetail>(orderUrl, {
          method: "PATCH",
          body: { status: nextStatus },
        }),
      );
      setNextStatus("");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  if (!order) {
    return (
      <p className="py-10 text-gray-500">{errorMessage || "주문을 불러오는 중이에요."}</p>
    );
  }

  const nextStatuses = getNextOrderStatuses(order.status);
  const infoRows: [string, string][] = [
    ["주문번호", formatOrderNumber(order.id)],
    ["주문일", formatDate(order.orderedAt)],
    ["주문자", `${order.member.name} (${order.member.email})`],
    ["목표 예산", order.targetBudget === null ? "-" : formatPrice(order.targetBudget)],
    ["받는 사람", order.receiverName],
    ["연락처", order.receiverPhone],
    ["주소", order.shippingAddress],
    ["현재 상태", ORDER_STATUS_LABELS[order.status]],
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">관리자 주문 상세</h1>
        <Link href="/admin/orders" className="rounded border border-gray-400 px-4 py-2 text-sm">
          목록으로
        </Link>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-3 rounded-md border border-gray-300 p-5 text-sm">
        {infoRows.map(([label, value]) => (
          <div key={label} className="flex gap-4">
            <dt className="w-20 shrink-0 text-gray-500">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mb-3 mt-8 text-lg font-semibold">패키지 구성</h2>
      <table className="w-full border border-gray-300 text-sm">
        <thead className="bg-gray-100 text-left">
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
          <tr className="border-t border-gray-300 font-semibold">
            <td className="p-3" colSpan={3}>
              결제 금액
            </td>
            <td className="p-3">{formatPrice(order.totalAmount)}</td>
          </tr>
        </tfoot>
      </table>

      <h2 className="mb-3 mt-8 text-lg font-semibold">주문 상태 변경</h2>
      {nextStatuses.length === 0 ? (
        <p className="text-sm text-gray-500">더 바꿀 수 있는 상태가 없어요.</p>
      ) : (
        <div className="flex items-center gap-3">
          <select
            aria-label="변경할 상태"
            value={nextStatus}
            onChange={(event) => setNextStatus(event.target.value as OrderStatus | "")}
            className="rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">상태 선택</option>
            {nextStatuses.map((status) => (
              <option key={status} value={status}>
                {ORDER_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleStatusSave}
            disabled={!nextStatus || isSaving}
            className="rounded bg-gray-800 px-5 py-2 text-sm text-white disabled:opacity-50"
          >
            상태 저장
          </button>
        </div>
      )}
      <p className="mt-2 text-xs text-gray-500">
        결제완료 → 배송중 → 배송완료 순서, 또는 결제완료 상태에서 취소
      </p>

      {errorMessage && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
