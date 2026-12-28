/**
 * 주문 완료 화면 본체 (와이어프레임 7페이지)
 *
 * 주문번호, 구성 상품, 결제 금액을 보여 줍니다. 데이터는 완료 페이지(서버)가 DB 에서 읽어 넘깁니다.
 */
import Link from "next/link";

import { formatPrice } from "@/lib/format";
import { formatOrderNumber } from "@/lib/format-order";

import type { OrderDetail } from "@/types/order";

import OrderCelebration from "./order-celebration";

export default function OrderComplete({ order }: { order: OrderDetail }) {
  return (
    <section className="order-done mx-auto max-w-lg">
      <OrderCelebration />
      <h1 className="text-center">주문이 완료되었어요</h1>
      <p className="mt-2 text-center text-gray-600">
        주문번호 {formatOrderNumber(order.id)}
      </p>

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
        <Link href="/mypage/orders" className="action action-secondary">
          주문 내역
        </Link>
        <Link href="/" className="action">
          홈으로
        </Link>
      </div>
    </section>
  );
}
