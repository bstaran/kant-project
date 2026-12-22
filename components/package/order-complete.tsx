"use client";

/**
 * 주문 완료 화면 본체 (와이어프레임 7페이지)
 *
 * GET /api/orders/[id] 로 주문을 읽어 주문번호, 구성 상품, 결제 금액을 보여 줍니다.
 */
import Link from "next/link";
import { useEffect, useState } from "react";

import { getErrorMessage, requestJson } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { formatOrderNumber } from "@/lib/format-order";

import type { OrderDetail } from "@/types/order";

interface OrderCompleteProps {
  orderId: string;
}

export default function OrderComplete({ orderId }: OrderCompleteProps) {
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadOrder() {
      try {
        setOrder(await requestJson<OrderDetail>(`/api/orders/${encodeURIComponent(orderId)}`));
      } catch (error) {
        setErrorMessage(getErrorMessage(error));
      }
    }

    loadOrder();
  }, [orderId]);

  if (!order) {
    return (
      <p className="py-10 text-center text-gray-500">
        {errorMessage || "주문 정보를 불러오는 중이에요."}
      </p>
    );
  }

  return (
    <section className="mx-auto max-w-md rounded-md border border-gray-300 p-8">
      <h1 className="text-2xl font-bold">주문이 완료되었어요</h1>
      <p className="mt-2 text-gray-600">주문번호 {formatOrderNumber(order.id)}</p>

      <ul className="mt-6 space-y-2 text-sm">
        {order.items.map((item) => (
          <li key={item.productId} className="flex justify-between gap-4">
            <span>
              {item.productName} × {item.quantity}
            </span>
            <span>{formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex justify-between border-t border-gray-300 pt-4 font-semibold">
        <span>결제 금액</span>
        <span>{formatPrice(order.totalAmount)}</span>
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <Link href="/package" className="rounded border border-gray-400 px-5 py-2 text-sm">
          장바구니로
        </Link>
        <Link href="/" className="rounded bg-gray-800 px-5 py-2 text-sm text-white">
          홈으로
        </Link>
      </div>
    </section>
  );
}
