/**
 * 상품 상세 페이지 /products/[id] (와이어프레임 3페이지)
 *
 * 이미지, 브랜드, 품번, 가격, 평점, 치수(cm), 판매 상태와 재고, 수량 선택 + 장바구니 담기, 설명, 리뷰를 보여 줍니다.
 * 상품 id 에 ":" 가 있어 주소에서는 인코딩된 값(daiso%3A1024076)으로 들어오므로 decode 해서 씁니다.
 */
import { ChevronRight, Star } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { RecordProductView } from "@/components/products/recently-viewed-products";
import { isProductSoldOut } from "@/lib/package/package-item-availability";
import ProductPhoto from "@/components/products/product-photo";
import ProductPurchasePanel from "@/components/products/product-purchase-panel";
import SizeGuide from "@/components/products/size-guide";
import ProductReviews from "@/components/reviews/product-reviews";
import { Badge } from "@/components/ui/badge";
import { ServiceError } from "@/lib/service-error";
import { pool } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { getDisplayRating } from "@/lib/products/product-rating";
import { getProduct, getSizeComparison } from "@/lib/products/product-service";

import type { SearchParamsInput } from "@/lib/validation/product-input";
import type { Product } from "@/types/product";

import { getDimensions } from "./dimensions";
import { ProductGallery, ShelfCheck } from "./product-views";
import SizeChart from "./size-chart";
import "./detail.css";

async function SizeComparison({ product }: { product: Product }) {
  const items = await getSizeComparison(pool, product).catch(() => null);
  if (!items)
    return <p className="mt-8 text-sm text-gray-600">크기 비교를 불러오지 못했어요.</p>;
  if (!items.length) return null;
  return <SizeChart items={items} category={product.category} />;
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

async function ProductDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParamsInput>;
}) {
  await connection();
  const { id } = await params;
  const product = await findProductOrNotFound(decodeURIComponent(id));
  const size = getDimensions(product);
  const isSoldOut = isProductSoldOut(product);
  const rating = getDisplayRating(product);

  const dimensions = [
    ["가로", product.width],
    ["깊이", product.depth],
    ["높이", product.height],
  ] as const;

  return (
    <>
      <RecordProductView productId={product.id} />
      <nav
        className="mb-5 flex items-center gap-2 text-sm text-gray-600"
        aria-label="상품 경로"
      >
        <Link href="/products" className="hover:underline">
          전체 상품
        </Link>
        <ChevronRight size={15} aria-hidden="true" />
        <Link
          href={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:underline"
        >
          {product.category}
        </Link>
      </nav>

      <div className="detail-view">
        {size ? (
          <ProductGallery
            key={product.id}
            size={size}
            src={product.imageUrl}
            name={product.name}
          />
        ) : (
          <ProductPhoto src={product.imageUrl} name={product.name} zoomable />
        )}
        <div className="product-info">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="font-bold text-orange-700">{product.brand}</span>
            <span className="text-gray-500">품번 {product.productCode}</span>
          </div>
          <h1 className="mt-2">{product.name}</h1>
          <p className="mt-3 flex items-center gap-1 text-sm font-semibold">
            <Star size={19} fill="#ffb626" stroke="none" aria-hidden="true" />
            <span className="sr-only">평점</span>
            {rating === null ? "평점 없음" : `${rating.toFixed(1)} / 5`}
            <a href="#reviews" className="ml-2 font-normal text-gray-600 underline">
              리뷰 {product.reviewCount}개
            </a>
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-3xl font-extrabold">{formatPrice(product.price)}</p>
            <Badge tone={isSoldOut ? "danger" : "success"}>
              {isSoldOut ? "품절" : `판매중 / 재고 ${product.stock}개`}
            </Badge>
          </div>
          <div className={size ? "measurements compact-size" : "measurements"}>
            {!size && <SizeGuide />}
            <dl aria-label="상품 크기">
              {dimensions.map(([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value === null ? "미등록" : `${value} cm`}</dd>
                </div>
              ))}
            </dl>
          </div>

          <ProductPurchasePanel
            productId={product.id}
            productName={product.name}
            price={product.price}
            stock={product.stock}
            isSoldOut={isSoldOut}
          />
          {size && <ShelfCheck key={product.id} size={size} />}
        </div>
      </div>

      <Suspense
        fallback={<p className="mt-8 text-gray-600">상품 크기를 비교하고 있어요.</p>}
      >
        <SizeComparison product={product} />
      </Suspense>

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
                className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-600"
              >
                #{tag}
              </li>
            ))}
          </ul>
        )}
      </section>

      <ProductReviews productId={product.id} searchParams={searchParams} />
    </>
  );
}

export default function ProductDetailPage({
  params,
  searchParams,
}: PageProps<"/products/[id]">) {
  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <Suspense fallback={<p className="text-gray-500">상품 정보를 불러오는 중이에요.</p>}>
        <ProductDetail params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
