import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OrderStatusBadge } from "@/components/ui/badge";
import { requireUser } from "@/lib/auth";
import { pool } from "@/lib/db";
import { findOrderWithItems, toOrderDetail } from "@/lib/orders/order-queries";

type OrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

// 1. params 확인 + 인증 + DB 조회(findOrderWithItems) 부분만 분리
async function OrderDetailSection({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const user = await requireUser(`/mypage/orders/${id}`);

  const adminOrder = await findOrderWithItems(pool, id);

  // 주문이 없거나 본인 주문이 아니면 404 처리
  if (!adminOrder || adminOrder.member.id !== user.id) {
    notFound();
  }

  const order = toOrderDetail(adminOrder);

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">주문 상세 #{order.id}</h1>

      {/* 주문 요약 */}
      <section className="mb-6 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">주문 정보</h2>
        <dl className="grid gap-2 text-sm text-gray-700">
          <div>
            <dt className="inline font-medium text-gray-500">주문 상태</dt>
            <dd className="inline">
              <OrderStatusBadge status={order.status} />
            </dd>
          </div>
          <div>
            <dt className="inline font-medium text-gray-500">주문 일시</dt>
            <dd className="inline">{new Date(order.orderedAt).toLocaleString("ko-KR")}</dd>
          </div>
          <div>
            <dt className="inline font-medium text-gray-500">총 결제 금액</dt>
            <dd className="inline font-bold text-gray-900">
              {order.totalAmount.toLocaleString()}원
            </dd>
          </div>
        </dl>
      </section>

      {/* 배송지 정보 */}
      <section className="mb-6 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">배송 정보</h2>
        <dl className="grid gap-2 text-sm text-gray-700">
          <div>
            <dt className="inline font-medium text-gray-500">받는 분</dt>
            <dd className="inline">{order.receiverName}</dd>
          </div>
          <div>
            <dt className="inline font-medium text-gray-500">연락처</dt>
            <dd className="inline">{order.receiverPhone}</dd>
          </div>
          <div>
            <dt className="inline font-medium text-gray-500">배송지</dt>
            <dd className="inline">{order.shippingAddress}</dd>
          </div>
        </dl>
      </section>

      {/* 주문 상품 목록 */}
      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">주문 상품</h2>
        <ul className="divide-y divide-gray-200">
          {order.items.map((item) => (
            <li
              key={item.productId}
              className="flex items-center justify-between py-3 text-sm"
            >
              <div>
                <p className="font-medium text-gray-900">{item.productName}</p>
                <p className="text-xs text-gray-500">
                  {item.price.toLocaleString()}원 × {item.quantity}개
                </p>
                {order.status === "DELIVERED" && (
                  <Link
                    href={`/mypage/reviews?productId=${encodeURIComponent(item.productId)}`}
                    className="mt-1 inline-block text-sm underline"
                    aria-label={`${item.productName} 리뷰 작성 또는 수정`}
                  >
                    리뷰 작성/수정
                  </Link>
                )}
              </div>
              <p className="font-semibold text-gray-900">
                {(item.price * item.quantity).toLocaleString()}원
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

// 2. 페이지 틀(목록으로 돌아가기 링크)은 즉시 보여주고, 상세 정보만 Suspense로 감싸기
export default function MyOrderDetailPage({ params }: OrderDetailPageProps) {
  return (
    <main className="account mx-auto max-w-3xl px-6 py-12">
      <div className="mb-4 flex justify-end">
        <Link
          href="/mypage/orders"
          className="text-sm text-gray-600 underline hover:text-gray-900"
        >
          주문 목록으로
        </Link>
      </div>

      <Suspense
        fallback={<p className="text-sm text-gray-500">주문 상세 정보를 불러오는 중...</p>}
      >
        <OrderDetailSection params={params} />
      </Suspense>
    </main>
  );
}
