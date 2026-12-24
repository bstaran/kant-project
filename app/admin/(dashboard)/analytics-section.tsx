/**
 * 관리자 대시보드 홈의 통계 영역
 */
import { connection } from "next/server";
import { Suspense } from "react";

import EmptyState from "@/components/common/empty-state";
import {
  ANALYTICS_DAYS,
  getCategorySales,
  getDailySales,
} from "@/lib/admin/admin-analytics-service";
import { pool } from "@/lib/db";
import { requireAdminId } from "@/lib/require-auth";

import CategorySalesChart from "./category-sales-chart";
import DailySalesChart from "./daily-sales-chart";

const EMPTY_DESCRIPTION = "주문이 들어오면 차트가 표시됩니다.";

async function DailySalesContent() {
  await connection();
  await requireAdminId();

  const dailySales = await getDailySales(pool);

  if (dailySales.every(({ orderCount }) => orderCount === 0)) {
    return (
      <EmptyState
        title={`최근 ${ANALYTICS_DAYS}일 동안 주문이 없습니다.`}
        description={EMPTY_DESCRIPTION}
      />
    );
  }

  return <DailySalesChart dailySales={dailySales} />;
}

async function CategorySalesContent() {
  await connection();
  await requireAdminId();

  const categorySales = await getCategorySales(pool);

  if (categorySales.length === 0) {
    return (
      <EmptyState
        title={`최근 ${ANALYTICS_DAYS}일 동안 판매된 상품이 없습니다.`}
        description={EMPTY_DESCRIPTION}
      />
    );
  }

  return <CategorySalesChart categorySales={categorySales} />;
}

function ChartLoading({ label }: { label: string }) {
  return (
    <p
      role="status"
      className="flex h-64 items-center justify-center text-sm text-gray-500"
    >
      {label} 불러오는 중이에요.
    </p>
  );
}

const CARD_CLASS =
  "rounded-lg border border-gray-200 bg-white p-5 text-gray-900";

export default function AnalyticsSection() {
  return (
    <section aria-labelledby="analytics-heading" className="mt-10">
      <h2 id="analytics-heading" className="text-xl font-bold">
        통계
      </h2>
      <p className="mt-1 mb-4 text-sm text-gray-500">
        오늘을 포함한 최근 {ANALYTICS_DAYS}일 기준이며 취소 주문은 제외합니다.
      </p>
      <div className="grid gap-6">
        <div className={CARD_CLASS}>
          <h3 className="mb-4 text-lg font-semibold">일별 주문 수와 매출</h3>
          <Suspense fallback={<ChartLoading label="일별 추이를" />}>
            <DailySalesContent />
          </Suspense>
        </div>
        <div className={CARD_CLASS}>
          <h3 className="mb-4 text-lg font-semibold">
            카테고리별 판매 비율 (금액 기준)
          </h3>
          <Suspense fallback={<ChartLoading label="판매 비율을" />}>
            <CategorySalesContent />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
