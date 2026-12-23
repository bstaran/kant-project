import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { pool } from "@/lib/db";
import type { OrderStatus } from "@/types/order";

type MyOrderRow = {
  id: string;
  total_amount: number;
  status: OrderStatus;
  ordered_at: Date;
};

// 1. DB 조회와 목록 렌더링만 별도 컴포넌트로 분리
async function OrderListSection() {
  const user = await requireUser("/mypage/orders");

  const result = await pool.query<MyOrderRow>(
    `SELECT id, total_amount, status, ordered_at
       FROM orders
      WHERE member_id = $1
      ORDER BY ordered_at DESC`,
    [user.id],
  );

  const orders = result.rows;

  if (orders.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
        <p className="mb-4 text-sm text-gray-600">아직 주문 내역이 없습니다.</p>
        <Link
          href="/products"
          className="inline-block rounded bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-800"
        >
          상품 보러 가기
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {orders.map((order) => (
        <li
          key={order.id}
          className="rounded-lg border border-gray-200 bg-white p-5"
        >
          <Link
            href={`/mypage/orders/${order.id}`}
            className="flex items-center justify-between gap-4 hover:opacity-80"
          >
            <div>
              <p className="text-sm font-semibold text-gray-900">
                주문번호 #{order.id}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {order.ordered_at.toLocaleString("ko-KR")}
              </p>
            </div>

            <div className="text-right">
              <p className="text-sm font-bold text-gray-900">
                {order.total_amount.toLocaleString()}원
              </p>
              <p className="mt-1 text-xs text-gray-600">{order.status}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// 2. 페이지 본체는 즉시 보여주고, 목록 부분만 Suspense로 감싸기
export default function MyOrdersPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">주문 내역</h1>
        <Link
          href="/mypage"
          className="text-sm text-gray-600 underline hover:text-gray-900"
        >
          마이페이지로 돌아가기
        </Link>
      </div>

      <Suspense
        fallback={
          <p className="text-sm text-gray-500">주문 내역을 불러오는 중...</p>
        }
      >
        <OrderListSection />
      </Suspense>
    </main>
  );
}
