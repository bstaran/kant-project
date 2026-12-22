"use client";

/**
 * 관리자 주문 목록 화면 본체 (와이어프레임 13페이지)
 *
 * - 위쪽 탭(전체/결제완료/배송중/배송완료/취소)으로 상태 필터링
 * - 10건씩 페이지 나누기 (이전/다음)
 * - 상세 링크 → /admin/orders/[id]
 */
import Link from "next/link";
import { useEffect, useState } from "react";

import { getErrorMessage, requestJson } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { formatDate, formatOrderNumber } from "@/lib/format-order";
import { ORDER_STATUS_LABELS, ORDER_STATUSES } from "@/lib/order-status";

import type { AdminOrderListItem } from "@/lib/admin/admin-order-service";
import type { PaginatedResult } from "@/types/api";
import type { OrderStatus } from "@/types/order";

const PAGE_SIZE = 10;

export default function AdminOrderListView() {
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [page, setPage] = useState(1);
  const [orderList, setOrderList] = useState<PaginatedResult<AdminOrderListItem> | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const searchParams = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (status) {
      searchParams.set("status", status);
    }

    async function loadOrders() {
      try {
        setOrderList(
          await requestJson<PaginatedResult<AdminOrderListItem>>(`/api/admin/orders?${searchParams}`),
        );
        setErrorMessage("");
      } catch (error) {
        setErrorMessage(getErrorMessage(error));
      }
    }

    loadOrders();
  }, [status, page]);

  /**
   * 탭을 바꾸면 1페이지부터 다시 보여 줍니다.
   */
  function handleStatusSelect(nextStatus: OrderStatus | null) {
    setStatus(nextStatus);
    setPage(1);
  }

  const pageCount = Math.max(1, Math.ceil((orderList?.totalCount ?? 0) / PAGE_SIZE));
  const tabs: { label: string; value: OrderStatus | null }[] = [
    { label: "전체", value: null },
    ...ORDER_STATUSES.map((value) => ({ label: ORDER_STATUS_LABELS[value], value })),
  ];

  return (
    <div>
      <div className="flex gap-2" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.label}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => handleStatusSelect(tab.value)}
            className={`rounded border px-4 py-1.5 text-sm ${
              status === tab.value
                ? "border-gray-800 bg-gray-800 text-white"
                : "border-gray-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {errorMessage && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      <table className="mt-4 w-full border border-gray-300 text-sm">
        <thead className="bg-gray-100 text-left">
          <tr>
            <th className="p-3">주문번호</th>
            <th className="p-3">주문자</th>
            <th className="p-3">주문일</th>
            <th className="p-3">결제 금액</th>
            <th className="p-3">상태</th>
            <th className="p-3">상세</th>
          </tr>
        </thead>
        <tbody>
          {orderList?.items.map((order) => (
            <tr key={order.id} className="border-t border-gray-200">
              <td className="p-3">{formatOrderNumber(order.id)}</td>
              <td className="p-3">{order.member.name}</td>
              <td className="p-3">{formatDate(order.orderedAt)}</td>
              <td className="p-3">{formatPrice(order.totalAmount)}</td>
              <td className="p-3">{ORDER_STATUS_LABELS[order.status]}</td>
              <td className="p-3">
                <Link href={`/admin/orders/${order.id}`} className="underline">
                  상세
                </Link>
              </td>
            </tr>
          ))}
          {orderList?.items.length === 0 && (
            <tr>
              <td colSpan={6} className="p-8 text-center text-gray-500">
                주문이 없어요.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="mt-4 flex items-center justify-center gap-3 text-sm">
        <button
          type="button"
          onClick={() => setPage(page - 1)}
          disabled={page <= 1}
          className="disabled:opacity-40"
        >
          이전
        </button>
        <span>
          {page} / {pageCount}
        </span>
        <button
          type="button"
          onClick={() => setPage(page + 1)}
          disabled={page >= pageCount}
          className="disabled:opacity-40"
        >
          다음
        </button>
      </div>
    </div>
  );
}
