/**
 * 상품 상세 페이지 /products/[id] (와이어프레임 3페이지)
 *
 * 이미지, 브랜드, 품번, 가격, 평점, 치수(cm), 판매 상태와 재고, 수량 선택 + 장바구니 담기, 설명을 보여 줍니다.
 * 상품 id 에 ":" 가 있어 주소에서는 인코딩된 값(daiso%3A1024076)으로 들어오므로 decode 해서 씁니다.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import ProductPurchasePanel from "@/components/products/product-purchase-panel";
import { RecordProductView } from "@/components/products/recently-viewed-products";
import { ServiceError } from "@/lib/service-error";
import { pool } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { isProductSoldOut } from "@/lib/package/package-item-availability";
import { getProduct } from "@/lib/products/product-service";

import type { Product } from "@/types/product";

function formatDimension(value: number | null): string {
  return value === null ? "-" : String(value);
}

// 없는 상품이면 Next.js 404 화면(app/not-found.tsx)을 보여 줍니다.
async function findProductOrNotFound(productId: string): Promise<Product> {
  try {
    return await getProduct(pool, productId);
  } catch (error) {
    if (error instanceof ServiceError && error.status === 404) {
      notFound();
    }
    throw error;
  }
}

async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const product = await findProductOrNotFound(decodeURIComponent(id));
  const isSoldOut = isProductSoldOut(product);

  const infoRows: [string, string][] = [
    [
      "평점",
      product.rating === null
        ? "평점 없음"
        : `${product.rating.toFixed(1)} / 5`,
    ],
    [
      "치수",
      `가로 ${formatDimension(product.width)} × 깊이 ${formatDimension(product.depth)} × 높이 ${formatDimension(product.height)} cm`,
    ],
    ["판매 상태", isSoldOut ? "품절" : `판매중 · 재고 ${product.stock}개`],
  ];

  return (
    <>
      <RecordProductView productId={product.id} />
      <nav className="mb-6 text-sm text-gray-500">
        <Link href="/products" className="hover:underline">
          상품 목록
        </Link>
        {" › "}
        <Link
          href={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:underline"
        >
          {product.category}
        </Link>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded border border-gray-200 bg-gray-100">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-contain"
            />
          ) : (
            <span className="text-sm text-gray-600">상품 이미지</span>
          )}
        </div>

        <div>
          <p className="text-sm text-gray-500">
            {product.brand} · 품번 {product.productCode}
          </p>
          <h1 className="mt-2 text-2xl font-bold">{product.name}</h1>
          <p className="mt-3 text-2xl font-bold">
            {formatPrice(product.price)}
          </p>

          <dl className="mt-6 space-y-2 text-sm">
            {infoRows.map(([label, value]) => (
              <div key={label} className="flex gap-4">
                <dt className="w-16 shrink-0 text-gray-500">{label}</dt>
                <dd
                  className={
                    label === "판매 상태" && isSoldOut
                      ? "text-red-600"
                      : undefined
                  }
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <ProductPurchasePanel
            productId={product.id}
            stock={product.stock}
            isSoldOut={isSoldOut}
          />
        </div>
      </div>

      <section className="mt-12 border-t border-gray-200 pt-6">
        <h2 className="text-lg font-semibold">상품 설명</h2>
        <p className="mt-3 whitespace-pre-line text-sm text-gray-700">
          {product.description?.trim() || "등록된 상품 설명이 없어요."}
        </p>
        {product.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {product.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600"
              >
                #{tag}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function ProductDetailPage({
  params,
}: PageProps<"/products/[id]">) {
  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <Suspense
        fallback={
          <p className="text-gray-500">상품 정보를 불러오는 중이에요.</p>
        }
      >
        <ProductDetail params={params} />
      </Suspense>
    </main>
  );
}
