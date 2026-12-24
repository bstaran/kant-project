import { Suspense } from "react";

import { requireAdmin } from "@/lib/auth";

import AdminSidebar from "./admin-sidebar";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="shrink-0 border-b border-gray-200 bg-white md:w-48 md:border-r md:border-b-0">
        <Suspense fallback={null}>
          <AdminSidebar />
        </Suspense>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
