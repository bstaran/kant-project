import Link from "next/link";

import { formatPrice } from "@/lib/format";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const isSoldOut = product.status === "SOLD_OUT" || product.stock <= 0;

  return (
    <Link
      href={`/products/${encodeURIComponent(product.id)}`}
      className="block overflow-hidden rounded-md border border-gray-300 bg-white p-3 transition hover:shadow-md"
    >
      {/* 상품 이미지 */}
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-gray-100">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-contain"
            loading="lazy"
          />
        ) : (
          <span className="text-sm text-gray-500">상품 이미지</span>
        )}

        {isSoldOut && (
          <span className="absolute left-2 top-2 rounded bg-gray-800 px-2 py-1 text-xs text-white">
            품절
          </span>
        )}
      </div>

      {/* 브랜드 및 카테고리 */}
      <p className="mt-3 text-sm text-gray-500">
        {product.brand} · {product.category}
      </p>

      {/* 상품명 */}
      <h3 className="mt-2 line-clamp-2 min-h-12 font-semibold text-gray-900">
        {product.name}
      </h3>

      {/* 상품 치수 */}
      <p className="mt-1 text-xs text-gray-500">
        {product.width ?? "-"} × {product.depth ?? "-"} × {product.height ?? "-"} cm
      </p>

      {/* 가격 및 평점 */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="font-bold text-gray-900">
          {formatPrice(product.price)}
        </span>

        <span className="text-sm text-gray-500">
          {product.rating === null ? "평점 없음" : `★ ${product.rating.toFixed(1)}`}
        </span>
      </div>
    </Link>
  );
}
