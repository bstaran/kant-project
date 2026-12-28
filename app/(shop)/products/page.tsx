/**
 * 상품 목록 페이지 /products (와이어프레임 2페이지)
 *
 * 주소의 조건(?category=&brand=&w=&d=&h=&sort=&page=)으로 Supabase 에서 상품을 읽어
 * 왼쪽 필터 + 3열 상품 카드 + 페이지 이동을 보여 줍니다.
 */
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import Pagination from "@/components/products/pagination";
import ProductFilterForm from "@/components/products/product-filter-form";
import ProductGrid from "@/components/products/product-grid";
import { pool } from "@/lib/db";
import { listProducts } from "@/lib/products/product-service";
import { parseProductFilter } from "@/lib/validation/product-input";

import type { SearchParamsInput } from "@/lib/validation/product-input";

import CategoryNav, { AppliedFilters } from "./category-nav";
import "./catalog.css";

async function ProductListContent({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  await connection();
  const params = await searchParams;
  const filter = parseProductFilter(params);
  const result = await listProducts(pool, filter);

  return (
    <>
      <CategoryNav filter={filter} />
      <div className="flex flex-col gap-6 md:flex-row md:gap-8">
        <aside className="md:w-72 md:shrink-0">
          <ProductFilterForm key={JSON.stringify(filter)} filter={filter} />
        </aside>

        <section className="min-w-0 flex-1">
          <p className="mb-4 font-semibold">
            {filter.q && "‘" + filter.q + "’ "}
            {filter.category ?? "상품"}{" "}
            <b className="text-orange-700">{result.totalCount}</b>개
          </p>

          <AppliedFilters filter={filter} />
          {result.items.length === 0 ? (
            <div className="empty-view">
              <span className="puppy" aria-hidden="true" />
              <p className="font-bold">조건에 맞는 상품이 없어요.</p>
              <p className="mt-2 text-sm text-gray-600">
                입력한 치수나 브랜드를 바꿔 보세요.
              </p>
              <Link href="/products" className="mt-5 inline-block font-semibold underline">
                모든 필터 지우기
              </Link>
            </div>
          ) : (
            <ProductGrid products={result.items} />
          )}

          <Pagination
            basePath="/products"
            searchParams={params}
            page={result.page}
            limit={result.limit}
            totalCount={result.totalCount}
          />
        </section>
      </div>
    </>
  );
}

export default function ProductListPage({ searchParams }: PageProps<"/products">) {
  return (
    <main className="wrap py-8">
      <h1 className="mb-6 text-2xl font-bold">전체 상품</h1>
      <Suspense fallback={<p className="text-gray-500">상품을 불러오는 중이에요.</p>}>
        <ProductListContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
