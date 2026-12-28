/**
 * 관리자 주문 목록 화면 본체 (와이어프레임 13페이지)
 *
 * - 위쪽 탭(전체/결제완료/배송중/배송완료/취소)으로 상태 필터링: ?status=
 * - 10건씩 페이지 나누기: ?page=
 * - 상세 링크 → /admin/orders/[id]
 */
import Link from "next/link";

import { OrderStatusBadge } from "@/components/ui/badge";
import Pagination from "@/components/products/pagination";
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

function createStatusHref(status: OrderStatus | null): string {
  return status ? `/admin/orders?status=${status}` : "/admin/orders";
}

export default function AdminOrderListView({ orderList, status }: AdminOrderListViewProps) {
  const { page, limit, totalCount } = orderList;
  const tabs: { label: string; value: OrderStatus | null }[] = [
    { label: "전체", value: null },
    ...ORDER_STATUSES.map((value) => ({ label: ORDER_STATUS_LABELS[value], value })),
  ];

  return (
    <div>
      <nav className="flex flex-wrap gap-2" aria-label="주문 상태 필터">
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={createStatusHref(tab.value)}
            aria-current={status === tab.value ? "page" : undefined}
            className={`rounded border px-4 py-1.5 text-sm ${
              status === tab.value
                ? "border-gray-800 bg-gray-800 text-white"
                : "border-gray-300 text-gray-700 hover:bg-gray-100"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <div className="overflow-x-auto">
        <table className="order-grid mt-4 w-full border border-gray-300 text-sm">
          <thead className="bg-gray-100 text-left text-gray-900">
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
              <tr key={order.id} className="border-t border-gray-200 hover:bg-gray-50">
                <td className="p-3">{formatOrderNumber(order.id)}</td>
                <td className="p-3">{order.member.name}</td>
                <td className="p-3">{formatDate(order.orderedAt)}</td>
                <td className="p-3">{formatPrice(order.totalAmount)}</td>
                <td className="p-3">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="p-3">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="inline-block rounded border border-gray-400 px-3 py-1 hover:bg-gray-100"
                  >
                    상세
                  </Link>
                </td>
              </tr>
            ))}
            {orderList.items.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-600">
                  주문이 없어요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        basePath="/admin/orders"
        searchParams={{ status: status ?? undefined }}
        page={page}
        limit={limit}
        totalCount={totalCount}
      />
    </div>
  );
}
