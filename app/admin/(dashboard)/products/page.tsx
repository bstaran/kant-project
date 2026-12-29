import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import AdminProductList from "@/components/admin/admin-product-list";
import Pagination from "@/components/products/pagination";
import Button from "@/components/ui/button";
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
        <div className="admin-filters">
          <label className="field min-w-48 flex-1">
            상품 검색
            <input
              name="q"
              type="search"
              defaultValue={filter.q ?? ""}
              maxLength={50}
              placeholder="상품명, 품번, 브랜드 검색"
              className="control"
            />
          </label>

          <label className="field">
            브랜드
            <select name="brand" defaultValue={filter.brand ?? ""} className="control">
              <option value="">전체 브랜드</option>
              <option value="다이소">다이소</option>
              <option value="이케아">이케아</option>
            </select>
          </label>

          <label className="field">
            카테고리
            <select name="category" defaultValue={filter.category ?? ""} className="control">
              <option value="">전체 카테고리</option>
              <option value="수납함">수납함</option>
              <option value="주방 정리용품">주방 정리용품</option>
              <option value="조명">조명</option>
            </select>
          </label>

          <Button type="submit" variant="secondary">
            검색
          </Button>

          <Link href="/admin/products" className="action action-outline">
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
