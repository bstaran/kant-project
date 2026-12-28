/**
 * 관리자 대시보드 홈의 최근 주문 영역
 */
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { OrderStatusBadge } from "@/components/ui/badge";
import EmptyState from "@/components/common/empty-state";
import { listAdminOrders } from "@/lib/admin/admin-order-service";
import { pool } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { formatDate, formatOrderNumber } from "@/lib/format-order";
import { requireAdminId } from "@/lib/require-auth";

const RECENT_ORDER_COUNT = 5;

async function RecentOrdersContent() {
  await connection();
  await requireAdminId();

  const { items: orders } = await listAdminOrders(pool, {
    status: null,
    page: 1,
    limit: RECENT_ORDER_COUNT,
  });

  if (orders.length === 0) {
    return (
      <EmptyState
        title="아직 주문이 없습니다."
        description="주문이 들어오면 최근 주문이 표시됩니다."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table
        aria-labelledby="recent-orders-heading"
        className="order-grid w-full text-sm whitespace-nowrap"
      >
        <thead className="bg-gray-100 text-left">
          <tr>
            <th scope="col" className="p-3">
              주문번호
            </th>
            <th scope="col" className="p-3">
              주문자
            </th>
            <th scope="col" className="p-3">
              주문일
            </th>
            <th scope="col" className="p-3">
              결제 금액
            </th>
            <th scope="col" className="p-3">
              상태
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-t border-gray-200">
              <td className="p-3">
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="underline underline-offset-2 hover:text-gray-600"
                >
                  {formatOrderNumber(order.id)}
                </Link>
              </td>
              <td className="p-3">{order.member.name}</td>
              <td className="p-3">{formatDate(order.orderedAt)}</td>
              <td className="p-3">{formatPrice(order.totalAmount)}</td>
              <td className="p-3">
                <OrderStatusBadge status={order.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function RecentOrdersSection() {
  return (
    <section aria-labelledby="recent-orders-heading" className="mt-10">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 id="recent-orders-heading" className="text-xl font-bold">
            최근 주문
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            취소 주문을 포함한 최신 {RECENT_ORDER_COUNT}건입니다.
          </p>
        </div>
        <Link
          href="/admin/orders"
          className="shrink-0 text-sm underline underline-offset-2"
        >
          전체 주문 보기
        </Link>
      </div>
      <div className="text-gray-900">
        <Suspense
          fallback={
            <p role="status" className="py-20 text-center text-sm text-gray-500">
              최근 주문을 불러오는 중이에요.
            </p>
          }
        >
          <RecentOrdersContent />
        </Suspense>
      </div>
    </section>
  );
}
