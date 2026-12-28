/**
 * /admin/analytics 페이지 (관리자 통계)
 */
import { connection } from "next/server";
import { Suspense } from "react";

import EmptyState from "@/components/common/empty-state";
import {
  getBrandComparisons,
  getCategoryBudgets,
  getCategorySales,
  getDailySales,
  getPopularProducts,
  POPULAR_PRODUCT_COUNT,
} from "@/lib/admin/admin-analytics-service";
import { pool } from "@/lib/db";
import { requireAdminId } from "@/lib/require-auth";
import { parseAnalyticsDays } from "@/lib/validation/analytics-input";
import type { AnalyticsDays } from "@/lib/validation/analytics-input";

import BrandComparisonChart from "./brand-comparison-chart";
import CategoryShareChart from "./category-share-chart";
import DailySalesChart from "./daily-sales-chart";
import PeriodFilter from "./period-filter";
import PopularProductsChart from "./popular-products-chart";

const EMPTY_DESCRIPTION = "주문이 들어오면 차트가 표시됩니다.";

interface PeriodProps {
  daysPromise: Promise<AnalyticsDays>;
}

async function PeriodFilterContent({ daysPromise }: PeriodProps) {
  return <PeriodFilter selectedDays={await daysPromise} />;
}

async function DailySalesContent({ daysPromise }: PeriodProps) {
  await connection();
  await requireAdminId();

  const days = await daysPromise;
  const dailySales = await getDailySales(pool, days);

  if (dailySales.every(({ orderCount }) => orderCount === 0)) {
    return (
      <EmptyState
        title={`최근 ${days}일 동안 주문이 없습니다.`}
        description={EMPTY_DESCRIPTION}
      />
    );
  }

  return <DailySalesChart dailySales={dailySales} />;
}

async function CategorySalesContent({ daysPromise }: PeriodProps) {
  await connection();
  await requireAdminId();

  const days = await daysPromise;
  const categorySales = await getCategorySales(pool, days);

  if (categorySales.length === 0) {
    return (
      <EmptyState
        title={`최근 ${days}일 동안 판매된 상품이 없습니다.`}
        description={EMPTY_DESCRIPTION}
      />
    );
  }

  return (
    <CategoryShareChart
      variant="donut"
      shares={categorySales.map(({ category, salesAmount, percentage }) => ({
        category,
        amount: salesAmount,
        percentage,
      }))}
    />
  );
}

async function BrandComparisonContent() {
  await connection();
  await requireAdminId();

  const brandComparisons = await getBrandComparisons(pool);

  if (brandComparisons.every(({ averagePrice }) => averagePrice === null)) {
    return (
      <EmptyState
        title="비교할 상품이 없습니다."
        description="다이소나 이케아 상품을 등록하면 차트가 표시됩니다."
      />
    );
  }

  return <BrandComparisonChart brandComparisons={brandComparisons} />;
}

async function CategoryBudgetContent() {
  await connection();
  await requireAdminId();

  const categoryBudgets = await getCategoryBudgets(pool);

  if (categoryBudgets.length === 0) {
    return (
      <EmptyState
        title="자취 패키지에 담긴 상품이 없습니다."
        description="회원이 상품을 담으면 차트가 표시됩니다."
      />
    );
  }

  return (
    <CategoryShareChart
      variant="pie"
      shares={categoryBudgets.map(({ category, budgetAmount, percentage }) => ({
        category,
        amount: budgetAmount,
        percentage,
      }))}
    />
  );
}

async function PopularProductsContent({ daysPromise }: PeriodProps) {
  await connection();
  await requireAdminId();

  const days = await daysPromise;
  const popularProducts = await getPopularProducts(pool, days);

  if (popularProducts.length === 0) {
    return (
      <EmptyState
        title={`최근 ${days}일 동안 판매된 상품이 없습니다.`}
        description={EMPTY_DESCRIPTION}
      />
    );
  }

  return <PopularProductsChart popularProducts={popularProducts} />;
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

const SECTION_CLASS =
  "rounded-lg border border-gray-200 bg-white p-5 text-gray-900";

export default function AdminAnalyticsPage({
  searchParams,
}: PageProps<"/admin/analytics">) {
  const daysPromise = searchParams.then(({ days }) => parseAnalyticsDays(days));

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">통계</h1>
          <p className="mt-1 text-sm text-gray-500">
            주문 통계는 오늘을 포함한 선택 기간 기준이며 취소 주문은 제외합니다.
          </p>
        </div>
        <Suspense fallback={<PeriodFilter selectedDays={null} />}>
          <PeriodFilterContent daysPromise={daysPromise} />
        </Suspense>
      </div>
      <div className="grid gap-6">
        <section className={SECTION_CLASS}>
          <h2 className="mb-4 text-lg font-semibold">일별 주문 수와 매출</h2>
          <Suspense fallback={<ChartLoading label="일별 추이를" />}>
            <DailySalesContent daysPromise={daysPromise} />
          </Suspense>
        </section>
        <section className={SECTION_CLASS}>
          <h2 className="mb-4 text-lg font-semibold">
            카테고리별 판매 비율 (금액 기준)
          </h2>
          <Suspense fallback={<ChartLoading label="판매 비율을" />}>
            <CategorySalesContent daysPromise={daysPromise} />
          </Suspense>
        </section>
        <section className={SECTION_CLASS}>
          <h2 className="mb-4 text-lg font-semibold">
            인기 상품 상위 {POPULAR_PRODUCT_COUNT}개 (판매 수량 기준)
          </h2>
          <Suspense fallback={<ChartLoading label="인기 상품을" />}>
            <PopularProductsContent daysPromise={daysPromise} />
          </Suspense>
        </section>
        <section className={SECTION_CLASS}>
          <h2 className="text-lg font-semibold">브랜드별 평균 가격과 평점</h2>
          <p className="mt-1 mb-4 text-sm text-gray-500">
            현재 등록된 전체 상품 기준입니다. 평점은 리뷰 평균을 쓰고, 리뷰가 없으면
            등록된 평점을 씁니다. 둘 다 없는 상품은 평점 평균에서 제외합니다.
          </p>
          <Suspense fallback={<ChartLoading label="브랜드 비교를" />}>
            <BrandComparisonContent />
          </Suspense>
        </section>
        <section className={SECTION_CLASS}>
          <h2 className="text-lg font-semibold">패키지 카테고리별 예산 배분</h2>
          <p className="mt-1 mb-4 text-sm text-gray-500">
            회원들이 현재 자취 패키지에 담아 둔 상품의 금액 합계 기준입니다.
          </p>
          <Suspense fallback={<ChartLoading label="예산 배분을" />}>
            <CategoryBudgetContent />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
