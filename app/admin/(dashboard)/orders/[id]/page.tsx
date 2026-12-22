/**
 * /admin/orders/[id] 페이지 (관리자 주문 상세)
 *
 * params 가 Promise 라서 Suspense 안에서 await 합니다. ([id] 주문 완료 페이지와 같은 구조)
 */
import { Suspense } from "react";

import AdminOrderDetail from "@/components/admin/admin-order-detail";

async function AdminOrderDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminOrderDetail orderId={id} />;
}

export default function AdminOrderDetailPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <Suspense fallback={<p className="text-gray-500">불러오는 중이에요.</p>}>
        <AdminOrderDetailContent params={params} />
      </Suspense>
    </main>
  );
}
