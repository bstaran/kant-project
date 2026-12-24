/**
 * /admin/orders 페이지 (관리자 주문 목록)
 */
import { connection } from "next/server";
import { Suspense } from "react";

import AdminOrderListView from "@/components/admin/admin-order-list";
import { listAdminOrders } from "@/lib/admin/admin-order-service";
import { pool } from "@/lib/db";
import { requireAdminId } from "@/lib/require-auth";
import { ServiceError } from "@/lib/service-error";
import {
  parseOrderStatusFilter,
  parsePositiveInt,
} from "@/lib/validation/order-input";

const PAGE_SIZE = 10;

async function loadOrders(searchParams: Record<string, string | string[] | undefined>) {
  const { status: statusParam, page } = searchParams;

  try {
    await requireAdminId();
    const status = parseOrderStatusFilter(
      typeof statusParam === "string" ? statusParam : null,
    );
    const requestedPage = parsePositiveInt({
      value: typeof page === "string" ? page : null,
      fallback: 1,
      max: 10_000,
    });
    const orderList = await listAdminOrders(pool, {
      status,
      page: requestedPage,
      limit: PAGE_SIZE,
    });
    const lastPage = Math.max(1, Math.ceil(orderList.totalCount / PAGE_SIZE));

    // 상태 변경으로 목록이 줄어 없는 페이지가 되면, 빈 화면 대신 마지막 페이지를 보여 줍니다.
    if (requestedPage > lastPage) {
      return {
        orderList: await listAdminOrders(pool, {
          status,
          page: lastPage,
          limit: PAGE_SIZE,
        }),
        status,
      };
    }

    return { orderList, status };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { errorMessage: error.message };
    }
    throw error;
  }
}

async function AdminOrderListContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const result = await loadOrders(await searchParams);

  if ("errorMessage" in result) {
    return <p role="alert" className="text-sm text-red-600">{result.errorMessage}</p>;
  }

  return <AdminOrderListView orderList={result.orderList} status={result.status} />;
}

export default function AdminOrderListPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    // NOTE: 다크 모드에서는 기본 글자색이 밝아지므로 배경색과 글자색을 함께 고정합니다.
    <div className="min-h-full flex-1 bg-white text-gray-900">
      <main className="mx-auto w-full max-w-6xl px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold">관리자 주문 목록</h1>
        <Suspense fallback={<p className="text-gray-600">불러오는 중이에요.</p>}>
          <AdminOrderListContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
