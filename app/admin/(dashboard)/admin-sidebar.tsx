"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type AdminMenu = {
  label: string;
  href: string;
  isReady: boolean;
};

const DASHBOARD_PATH = "/admin";

const ADMIN_MENUS: AdminMenu[] = [
  { label: "대시보드 홈", href: DASHBOARD_PATH, isReady: true },
  { label: "상품 관리", href: "/admin/products", isReady: true },
  { label: "주문 관리", href: "/admin/orders", isReady: true },
  { label: "회원 관리", href: "/admin/members", isReady: false },
];

function isCurrentMenu(pathname: string, href: string): boolean {
  if (pathname === href) {
    return true;
  }

  return href !== DASHBOARD_PATH && pathname.startsWith(`${href}/`);
}

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <nav aria-label="관리자 메뉴" className="p-4">
      <ul className="flex flex-wrap gap-1 text-sm md:flex-col">
        {ADMIN_MENUS.map(({ label, href, isReady }) => {
          if (!isReady) {
            return (
              <li key={href} className="px-3 py-2 text-gray-500">
                {label} <span className="text-xs">(준비 중)</span>
              </li>
            );
          }

          const isCurrent = isCurrentMenu(pathname, href);

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={`block rounded px-3 py-2 ${
                  isCurrent
                    ? "bg-gray-900 font-medium text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
