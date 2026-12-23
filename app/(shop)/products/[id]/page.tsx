import Link from "next/link";
import { notFound } from "next/navigation";

import AddToPackageButton from "@/components/products/add-to-package-button";

import { mockProducts } from "@/lib/mock-products";

interface ProductDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;
  const productId = Number(id);

  if (!/^\d+$/.test(id) || !Number.isSafeInteger(productId) || productId <= 0) {
    notFound();
  }

  const product = mockProducts.find((item) => item.id === productId);

  if (!product) {
    notFound();
  }

  const isSoldOut = product.status === "SOLD_OUT" || product.stock <= 0;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      {/* 현재 페이지 위치 */}
      <nav
        aria-label="현재 페이지 위치"
        className="mb-8 flex flex-wrap items-center gap-2 text-sm text-gray-500"
      >
        <Link href="/products" className="hover:underline">
          상품 목록
        </Link>

        <span>›</span>

        <Link
          href={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:underline"
        >
          {product.category}
        </Link>
      </nav>

      {/* 상품 상세 정보 */}
      <section className="grid items-start gap-10 md:grid-cols-2">
        {/* 상품 이미지 */}
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-lg border bg-gray-50">
          {product.imageUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-contain"
            />
          ) : (
            <span className="text-gray-400">상품 이미지 없음</span>
          )}
        </div>

        {/* 상품 기본 정보 */}
        <div className="space-y-5">
          <p className="text-sm text-gray-500">
            {product.brand} · 품번 {product.productCode}
          </p>

          <h1 className="text-3xl font-bold">{product.name}</h1>

          <p className="text-3xl font-bold">
            {product.price.toLocaleString("ko-KR")}원
          </p>

          {/* 상품 속성 */}
          <dl className="divide-y border-y text-sm">
            <div className="grid grid-cols-[100px_1fr] py-4">
              <dt className="text-gray-500">카테고리</dt>
              <dd>{product.category}</dd>
            </div>

            <div className="grid grid-cols-[100px_1fr] py-4">
              <dt className="text-gray-500">평점</dt>
              <dd>{product.rating.toFixed(1)} / 5</dd>
            </div>

            <div className="grid grid-cols-[100px_1fr] py-4">
              <dt className="text-gray-500">치수</dt>
              <dd>
                가로 {product.width} × 깊이 {product.depth} × 높이{" "}
                {product.height} cm
              </dd>
            </div>

            <div className="grid grid-cols-[100px_1fr] py-4">
              <dt className="text-gray-500">판매 상태</dt>
              <dd>
                {isSoldOut ? (
                  <span className="font-medium text-red-600">품절</span>
                ) : (
                  <span>판매중 · 재고 {product.stock}개</span>
                )}
              </dd>
            </div>
          </dl>

          {/* 수량 선택 및 패키지 담기 */}
          <AddToPackageButton product={product} />
        </div>
      </section>

      {/* 상품 설명 */}
      <section className="mt-12 border-t pt-8">
        <h2 className="mb-4 text-xl font-bold">상품 설명</h2>

        <p className="whitespace-pre-line leading-relaxed text-gray-600">
          {product.description || "등록된 상품 설명이 없습니다."}
        </p>

        {/* 상품 태그 */}
        {product.tags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {product.tags.map((tag) => (
              <Link
                key={tag}
                href={`/search?keyword=${encodeURIComponent(tag)}`}
                className="rounded-full bg-gray-100 px-3 py-1 text-sm hover:bg-gray-200"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* 원본 상품 출처 */}
        {product.sourceUrl && (
          <a
            href={product.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block text-sm text-gray-500 underline"
          >
            원본 상품 정보 확인
          </a>
        )}
      </section>
    </main>
  );
}
