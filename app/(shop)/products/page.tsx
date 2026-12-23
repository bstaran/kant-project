/**
 * 상품 목록 페이지 /products (와이어프레임 2페이지)
 *
 * 주소의 조건(?category=&brand=&w=&d=&h=&sort=&page=)으로 Supabase 에서 상품을 읽어
 * 왼쪽 필터 + 3열 상품 카드 + 페이지 이동을 보여 줍니다.
 */
import { connection } from "next/server";
import { Suspense } from "react";

import Pagination from "@/components/products/pagination";
import ProductFilterForm from "@/components/products/product-filter-form";
import ProductGrid from "@/components/products/product-grid";
import { pool } from "@/lib/db";
import { listProducts } from "@/lib/products/product-service";
import { parseProductFilter } from "@/lib/validation/product-input";

import type { SearchParamsInput } from "@/lib/validation/product-input";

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
    <div className="flex flex-col gap-8 md:flex-row">
      <aside className="md:w-56 md:shrink-0">
        <ProductFilterForm filter={filter} />
      </aside>

      <section className="flex-1">
        <p className="mb-4 text-sm text-gray-600">상품 {result.totalCount}개</p>

        {result.items.length === 0 ? (
          <p className="rounded border border-gray-200 py-16 text-center text-gray-500">
            조건에 맞는 상품이 없어요. 필터를 바꿔 보세요.
          </p>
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
  );
}

export default function ProductListPage({ searchParams }: PageProps<"/products">) {
  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-bold">상품 목록</h1>
      <Suspense fallback={<p className="text-gray-500">상품을 불러오는 중이에요.</p>}>
        <ProductListContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
