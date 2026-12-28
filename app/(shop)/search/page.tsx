/**
 * 검색 결과 페이지 /search?q=수납 (헤더 검색창에서 이동)
 *
 * 상품명, 품번, 브랜드, 태그에 검색어가 들어간 상품을 보여 주고,
 * 결과가 없으면 "검색 결과 없음" 안내를 보여 줍니다.
 */
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import Pagination from "@/components/products/pagination";
import ProductGrid from "@/components/products/product-grid";
import { pool } from "@/lib/db";
import { listProducts } from "@/lib/products/product-service";
import { parseProductFilter } from "@/lib/validation/product-input";

import type { SearchParamsInput } from "@/lib/validation/product-input";

async function SearchResult({ searchParams }: { searchParams: Promise<SearchParamsInput> }) {
  await connection();
  const params = await searchParams;
  const filter = parseProductFilter(params);

  if (!filter.q) {
    return <p className="text-gray-500">검색어를 입력해 주세요.</p>;
  }

  const result = await listProducts(pool, filter);

  if (result.totalCount === 0) {
    return (
      <div className="empty-view">
        <span className="puppy" aria-hidden="true" />
        <p className="font-semibold">&lsquo;{filter.q}&rsquo;에 대한 검색 결과가 없어요.</p>
        <p className="mt-2 text-sm text-gray-500">
          철자를 확인하거나 &lsquo;수납&rsquo;, &lsquo;조명&rsquo;처럼 더 짧은 단어로 검색해
          보세요.
        </p>
        <Link href="/products" className="mt-4 inline-block text-sm underline">
          전체 상품 보기
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-4 text-sm text-gray-600">
        &lsquo;{filter.q}&rsquo; 검색 결과 {result.totalCount}개
      </p>
      <ProductGrid products={result.items} />
      <Pagination
        basePath="/search"
        searchParams={params}
        page={result.page}
        limit={result.limit}
        totalCount={result.totalCount}
      />
    </>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <main className="wrap py-8">
      <h1 className="mb-6 text-2xl font-bold">검색 결과</h1>
      <Suspense fallback={<p className="text-gray-500">검색 중이에요.</p>}>
        <SearchResult searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
