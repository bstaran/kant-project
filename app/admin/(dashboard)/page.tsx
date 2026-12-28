/**
 * /admin 페이지 (관리자 대시보드 홈)
 */
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { getDashboardSummary } from "@/lib/admin/admin-dashboard-service";
import { pool } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { requireAdminId } from "@/lib/require-auth";

import RecentOrdersSection from "./recent-orders-section";

async function DashboardSummaryCards() {
  await connection();
  await requireAdminId();

  const summary = await getDashboardSummary(pool);
  const cards = [
    {
      icon: "buddy",
      label: "전체 회원 수",
      value: `${summary.memberCount.toLocaleString("ko-KR")}명`,
    },
    {
      icon: "storage",
      label: "리빙 상품 수",
      value: `${summary.productCount.toLocaleString("ko-KR")}개`,
    },
    {
      icon: "gift",
      label: "오늘의 패키지 주문 수",
      value: `${summary.todayOrderCount.toLocaleString("ko-KR")}건`,
      note: "취소 주문 제외",
    },
    {
      icon: "wallet",
      label: "모의 주문 매출 합계",
      value: formatPrice(summary.totalSales),
      note: "취소 주문 제외",
    },
  ];

  return (
    <dl className="metrics">
      {cards.map(({ label, value, note, icon }) => (
        <div
          key={label}
          className="rounded-lg border border-gray-200 bg-white p-5 text-gray-900"
        >
          <dt>
            <Image
              src={`/banggut/icons/${icon}.webp`}
              alt=""
              width={54}
              height={54}
              unoptimized
            />
            {label}
          </dt>
          <dd className="mt-2 text-2xl font-bold">{value}</dd>
          {note && <dd className="mt-1 text-xs text-gray-500">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export default function AdminDashboardPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">관리자 대시보드</h1>
        <Link href="/admin/analytics" className="stats-link">
          통계 보기
        </Link>
      </div>
      <Suspense fallback={<p className="text-gray-500">불러오는 중이에요.</p>}>
        <DashboardSummaryCards />
      </Suspense>
      <RecentOrdersSection />
    </main>
  );
}
