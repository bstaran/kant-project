import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { LogOut, Store } from "lucide-react";

import { logoutAction } from "@/app/actions/auth-actions";
import Brand from "@/components/common/brand";
import { requireAdmin } from "@/lib/auth";

import AdminSidebar from "./admin-sidebar";

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div className="admin">
      <header>
        <Brand />
        <b>관리자</b>
        <Link href="/">
          <Store size={17} /> 쇼핑몰
        </Link>
        <form action={logoutAction}>
          <button>
            <LogOut size={17} /> 로그아웃
          </button>
        </form>
      </header>
      <div className="admin-workspace">
        <aside>
          <Suspense fallback={null}>
            <AdminSidebar />
          </Suspense>
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
