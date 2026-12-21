import ProductCard from "./product-card";
import ProductFilter from "./product-filter";

import Pagination from "@/components/common/pagination";
import EmptyState from "@/components/common/empty-state";

import { mockProducts } from "@/lib/mock-products";
import { getProducts } from "@/lib/product-utils";

import type { ProductFilterParams } from "@/types/product";

interface ProductListProps {
  params: ProductFilterParams;
  pathname?: string;
  title?: string;
}

export default function ProductList({
  params,
  pathname = "/products",
  title = "상품 목록",
}: ProductListProps) {
  const { items, totalCount, totalPages, currentPage } = getProducts(
    mockProducts,
    params,
  );

  const query: Record<string, string> = {};

  Object.entries(params).forEach(([key, value]) => {
    if (key !== "page" && value !== undefined && value !== "") {
      query[key] = String(value);
    }
  });

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="mb-8 text-3xl font-bold">{title}</h1>

      <div className="grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside>
          <ProductFilter
            key={`${pathname}?${new URLSearchParams(query)}`}
            params={params}
            pathname={pathname}
          />
        </aside>

        <section>
          <p className="mb-5 text-sm text-gray-600">상품 {totalCount}개</p>

          {items.length === 0 ? (
            <EmptyState
              title="조건에 맞는 상품이 없습니다."
              description="브랜드, 카테고리 또는 치수를 변경해 주세요."
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                pathname={pathname}
                query={query}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
