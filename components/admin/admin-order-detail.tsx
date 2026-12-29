"use client";

import Link from "next/link";
import { useState } from "react";

import { changeOrderStatusAction } from "@/app/actions/admin-order-actions";
import OrderStatusModal from "@/components/admin/order-status-modal";
import Button from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import { formatDate, formatOrderNumber } from "@/lib/format-order";
import { getNextOrderStatuses } from "@/lib/order-status";

import type { ReactNode } from "react";
import type { AdminOrderDetail } from "@/types/admin";

export default function AdminOrderDetail({ order }: { order: AdminOrderDetail }) {
  const [editing, setEditing] = useState(false);
  const canEdit = getNextOrderStatuses(order.status).length > 0;
  const infoRows: [string, ReactNode][] = [
    ["주문번호", formatOrderNumber(order.id)],
    ["주문일", formatDate(order.orderedAt)],
    ["주문자", `${order.member.name} (${order.member.email})`],
    ["목표 예산", order.targetBudget === null ? "-" : formatPrice(order.targetBudget)],
    ["받는 사람", order.receiverName],
    ["연락처", order.receiverPhone],
    ["주소", order.shippingAddress],
    [
      "현재 상태",
      <div key="status" className="flex flex-wrap items-center gap-3">
        <OrderStatusBadge status={order.status} />
        {canEdit && (
          <Button
            variant="outline"
            size="sm"
            aria-haspopup="dialog"
            onClick={() => setEditing(true)}
          >
            상태 변경
          </Button>
        )}
      </div>,
    ],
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
          <div key={label} className="flex items-center gap-4">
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

      {editing && (
        <OrderStatusModal
          orderId={order.id}
          status={order.status}
          onSave={(status) => changeOrderStatusAction(order.id, status)}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}
