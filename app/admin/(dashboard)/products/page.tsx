import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import AdminProductList from "@/components/admin/admin-product-list";
import Pagination from "@/components/products/pagination";
import { listAdminProducts } from "@/lib/admin/admin-product-service";
import { pool } from "@/lib/db";
import { requireAdminId } from "@/lib/require-auth";
import { parseProductFilter } from "@/lib/validation/product-input";

import type { SearchParamsInput } from "@/lib/validation/product-input";

const PAGE_SIZE = 10;

async function AdminProductListContent({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  await connection();
  await requireAdminId();

  const params = await searchParams;
  const filter = parseProductFilter(params);

  const productList = await listAdminProducts(pool, {
    ...filter,
    limit: PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <form
        action="/admin/products"
        method="GET"
        className="rounded-lg border bg-gray-50 p-4"
      >
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-48 flex-1">
            <label htmlFor="q" className="mb-1 block text-sm font-medium">
              상품 검색
            </label>

            <input
              id="q"
              name="q"
              type="search"
              defaultValue={filter.q ?? ""}
              maxLength={50}
              placeholder="상품명, 품번, 브랜드 검색"
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400"
            />
          </div>

          <div>
            <label htmlFor="brand" className="mb-1 block text-sm font-medium">
              브랜드
            </label>

            <select
              id="brand"
              name="brand"
              defaultValue={filter.brand ?? ""}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900"
            >
              <option value="">전체 브랜드</option>
              <option value="다이소">다이소</option>
              <option value="이케아">이케아</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="category"
              className="mb-1 block text-sm font-medium"
            >
              카테고리
            </label>

            <select
              id="category"
              name="category"
              defaultValue={filter.category ?? ""}
              className="rounded-md border bg-white px-3 py-2"
            >
              <option value="">전체 카테고리</option>
              <option value="수납함">수납함</option>
              <option value="주방 정리용품">주방 정리용품</option>
              <option value="조명">조명</option>
            </select>
          </div>

          <button
            type="submit"
            className="rounded-md bg-gray-900 px-5 py-2 text-white hover:bg-gray-700"
          >
            검색
          </button>

          <Link
            href="/admin/products"
            className="rounded-md border bg-white px-4 py-2"
          >
            초기화
          </Link>
        </div>
      </form>

      <AdminProductList productList={productList} />

      <Pagination
        basePath="/admin/products"
        searchParams={params}
        page={productList.page}
        limit={productList.limit}
        totalCount={productList.totalCount}
      />
    </div>
  );
}

export default function AdminProductListPage({
  searchParams,
}: PageProps<"/admin/products">) {
  return (
    <main className="mx-auto min-h-screen max-w-7xl bg-white px-6 py-8 text-gray-900">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">리빙 상품 관리</h1>

          <p className="mt-2 text-sm text-gray-500">
            등록된 상품을 조회하고 관리할 수 있습니다.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-md bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700"
        >
          + 상품 등록
        </Link>
      </div>

      <Suspense
        fallback={
          <p className="text-sm text-gray-500">
            상품 목록을 불러오는 중이에요.
          </p>
        }
      >
        <AdminProductListContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
