/**
 * /admin/orders 페이지 (관리자 주문 목록)
 */
import AdminOrderListView from "@/components/admin/admin-order-list";

export default function AdminOrderListPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-bold">관리자 주문 목록</h1>
      <AdminOrderListView />
    </main>
  );
}
