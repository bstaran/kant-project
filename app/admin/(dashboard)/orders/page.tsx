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
    const orderList = await listAdminOrders(pool, {
      status,
      page: parsePositiveInt({
        value: typeof page === "string" ? page : null,
        fallback: 1,
        max: 10_000,
      }),
      limit: PAGE_SIZE,
    });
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
    <main className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-bold">관리자 주문 목록</h1>
      <Suspense fallback={<p className="text-gray-500">불러오는 중이에요.</p>}>
        <AdminOrderListContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
