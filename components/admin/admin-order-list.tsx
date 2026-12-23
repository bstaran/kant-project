/**
 * 관리자 주문 목록 화면 본체 (와이어프레임 13페이지)
 *
 * - 위쪽 탭(전체/결제완료/배송중/배송완료/취소)으로 상태 필터링: ?status=
 * - 10건씩 페이지 나누기: ?page=
 * - 상세 링크 → /admin/orders/[id]
 */
import Link from "next/link";

import { formatPrice } from "@/lib/format";
import { formatDate, formatOrderNumber } from "@/lib/format-order";
import { ORDER_STATUS_LABELS, ORDER_STATUSES } from "@/lib/order-status";

import type { AdminOrderListItem } from "@/lib/admin/admin-order-service";
import type { OrderStatus } from "@/types/order";
import type { PaginatedResult } from "@/types/pagination";

interface AdminOrderListViewProps {
  orderList: PaginatedResult<AdminOrderListItem>;
  status: OrderStatus | null;
}

function createListHref(status: OrderStatus | null, page: number): string {
  const searchParams = new URLSearchParams();
  if (status) {
    searchParams.set("status", status);
  }
  if (page > 1) {
    searchParams.set("page", String(page));
  }
  const query = searchParams.toString();
  return query ? `/admin/orders?${query}` : "/admin/orders";
}

export default function AdminOrderListView({ orderList, status }: AdminOrderListViewProps) {
  const { page, limit, totalCount } = orderList;
  const pageCount = Math.max(1, Math.ceil(totalCount / limit));
  const tabs: { label: string; value: OrderStatus | null }[] = [
    { label: "전체", value: null },
    ...ORDER_STATUSES.map((value) => ({ label: ORDER_STATUS_LABELS[value], value })),
  ];

  return (
    <div>
      <nav className="flex gap-2" aria-label="주문 상태 필터">
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={createListHref(tab.value, 1)}
            aria-current={status === tab.value ? "page" : undefined}
            className={`rounded border px-4 py-1.5 text-sm ${
              status === tab.value
                ? "border-gray-800 bg-gray-800 text-white"
                : "border-gray-300"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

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
          {orderList.items.map((order) => (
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
          {orderList.items.length === 0 && (
            <tr>
              <td colSpan={6} className="p-8 text-center text-gray-500">
                주문이 없어요.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="mt-4 flex items-center justify-center gap-3 text-sm">
        {page > 1 ? (
          <Link href={createListHref(status, page - 1)}>이전</Link>
        ) : (
          <span className="opacity-40">이전</span>
        )}
        <span>
          {page} / {pageCount}
        </span>
        {page < pageCount ? (
          <Link href={createListHref(status, page + 1)}>다음</Link>
        ) : (
          <span className="opacity-40">다음</span>
        )}
      </div>
    </div>
  );
}
