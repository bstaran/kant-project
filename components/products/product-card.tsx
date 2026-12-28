import Link from "next/link";
import { Ruler, Star } from "lucide-react";

import AddToPackageButton from "@/components/package/add-to-package-button";
import WishlistButton from "@/components/wishlist/wishlist-button";
import { formatPrice } from "@/lib/format";
import { getDisplayRating } from "@/lib/products/product-rating";
import type { Product } from "@/types/product";

import ProductPhoto from "./product-photo";

export default function ProductCard({ product }: { product: Product }) {
  const isSoldOut = product.status === "SOLD_OUT" || product.stock <= 0;

  return (
    <article className="product-card">
      <ProductPhoto src={product.imageUrl} name={product.name} />
      {isSoldOut ? (
        <span className="sold-out">품절</span>
      ) : (
        <AddToPackageButton productId={product.id} compactLabel={product.name} />
      )}
      <WishlistButton productId={product.id} productName={product.name} />
      <div className="product-summary">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-1 text-sm">
          <b>{product.brand}</b>
          <span className="flex items-center gap-1 font-semibold text-gray-700">
            <Star size={16} fill="#ffb626" stroke="none" />
            {getDisplayRating(product)?.toFixed(1) ?? "평점 없음"}
            {product.reviewCount > 0 && (
              <span className="font-normal text-gray-600">
                <span className="sr-only">리뷰 </span>({product.reviewCount})
              </span>
            )}
          </span>
        </div>
        <h3>
          <Link href={`/products/${encodeURIComponent(product.id)}`}>
            <span className="line-clamp-2">{product.name}</span>
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-600">
          <Ruler size={14} aria-hidden="true" />
          <span>
            <span className="sr-only">가로, 깊이, 높이 순서로 </span>
            {product.width ?? "-"} × {product.depth ?? "-"} × {product.height ?? "-"} cm
          </span>
        </p>
        <strong className="mt-auto block pt-2 text-xl">{formatPrice(product.price)}</strong>
      </div>
    </article>
  );
}
