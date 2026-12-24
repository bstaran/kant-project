/**
 * /admin/orders/[id] 페이지 (관리자 주문 상세)
 *
 * 서버에서 관리자 확인 후 DB 에서 주문을 읽습니다.
 */
import { connection } from "next/server";
import { Suspense } from "react";

import AdminOrderDetail from "@/components/admin/admin-order-detail";
import { getAdminOrder } from "@/lib/admin/admin-order-service";
import { pool } from "@/lib/db";
import { requireAdminId } from "@/lib/require-auth";
import { ServiceError } from "@/lib/service-error";
import { parseOrderId } from "@/lib/validation/order-input";

async function loadOrder(orderId: string) {
  try {
    await requireAdminId();
    return { order: await getAdminOrder(pool, parseOrderId(orderId)) };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { errorMessage: error.message };
    }
    throw error;
  }
}

async function AdminOrderDetailContent({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const result = await loadOrder(id);

  if ("errorMessage" in result) {
    return <p role="alert" className="text-sm text-red-600">{result.errorMessage}</p>;
  }

  return <AdminOrderDetail order={result.order} />;
}

export default function AdminOrderDetailPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    // NOTE: 다크 모드에서는 기본 글자색이 밝아지므로 배경색과 글자색을 함께 고정합니다.
    <div className="min-h-full flex-1 bg-white text-gray-900">
      <main className="mx-auto w-full max-w-6xl px-6 py-8">
        <Suspense fallback={<p className="text-gray-600">불러오는 중이에요.</p>}>
          <AdminOrderDetailContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
