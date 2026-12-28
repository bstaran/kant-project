/**
 * 메인 페이지 (와이어프레임 1페이지)
 *
 * 배너 + 추천 상품(평점 높은 순 3개) + 신상품(최근 등록 순 3개)을 Supabase product 테이블에서 읽습니다.
 * NOTE: 공식 추천 패키지는 조회 경로와 테이블이 아직 정해지지 않아 자리만 두었습니다.
 */
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import ProductGrid from "@/components/products/product-grid";
import RecentlyViewedProducts from "@/components/products/recently-viewed-products";
import { pool } from "@/lib/db";
import { listProducts } from "@/lib/products/product-service";

import type { ProductSort } from "@/types/product";
import RecommendedPackageSection from "@/components/package/recommended-package-section";

const HOME_SECTION_SIZE = 3;

// DB 를 읽는 부분. 재고/평점이 바뀌면 바로 보여야 하므로 캐시하지 않고 요청 때마다 읽습니다.
async function HomeProductSection({ sort }: { sort: ProductSort }) {
  await connection();
  const { items } = await listProducts(pool, {
    sort,
    page: 1,
    limit: HOME_SECTION_SIZE,
  });

  if (items.length === 0) {
    return <p className="text-sm text-gray-500">아직 등록된 상품이 없어요.</p>;
  }

  return <ProductGrid products={items} />;
}

function SectionFallback() {
  return <p className="text-sm text-gray-500">상품을 불러오는 중이에요.</p>;
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* 메인 배너 */}
        <section className="mb-10">
          <div className="flex aspect-[4/1] items-center justify-center border border-gray-300 bg-gray-200 text-gray-600">
            배너 이미지
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <p className="text-lg">내 공간과 예산에 딱 맞는 자취방 꿀템</p>

            <Link
              href="/products"
              className="shrink-0 rounded bg-gray-800 px-5 py-3 text-sm text-white hover:bg-gray-700"
            >
              전체 상품 보기
            </Link>
          </div>
        </section>

        {/* 추천 상품 */}
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-3">
            <h2 className="text-2xl font-bold">추천 상품</h2>
            <span className="text-sm text-gray-500">평점 높은 순</span>
          </div>
          <Suspense fallback={<SectionFallback />}>
            <HomeProductSection sort="rating-desc" />
          </Suspense>
        </section>

        {/* 신상품 */}
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-3">
            <h2 className="text-2xl font-bold">신상품</h2>
            <span className="text-sm text-gray-500">최근 등록 순</span>
          </div>
          <Suspense fallback={<SectionFallback />}>
            <HomeProductSection sort="latest" />
          </Suspense>
        </section>

        <RecentlyViewedProducts />

        {/* 공식 추천 패키지 */}
        <Suspense
          fallback={
            <p className="text-sm text-gray-500">
              추천 패키지를 불러오는 중이에요.
            </p>
          }
        >
          <RecommendedPackageSection />
        </Suspense>
      </div>
    </main>
  );
}
