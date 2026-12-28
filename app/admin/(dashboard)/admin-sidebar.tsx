"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, LayoutDashboard, Package, ReceiptText, Users } from "lucide-react";

const menus = [
  { label: "대시보드", href: "/admin", icon: LayoutDashboard },
  { label: "통계", href: "/admin/analytics", icon: ChartColumn },
  { label: "상품 관리", href: "/admin/products", icon: Package },
  { label: "주문 관리", href: "/admin/orders", icon: ReceiptText },
  { label: "회원 관리", href: "/admin/members", icon: Users },
];

export default function AdminSidebar() {
  const path = usePathname();
  return (
    <nav aria-label="관리자 메뉴" className="admin-menu">
      {menus.map(({ label, href, icon: Icon }) => {
        const current = path === href || (href !== "/admin" && path.startsWith(href + "/"));
        return (
          <Link key={href} href={href} aria-current={current ? "page" : undefined}>
            <Icon size={19} /> {label}
          </Link>
        );
      })}
    </nav>
  );
}
