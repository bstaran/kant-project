"use client";

import { createContext, use } from "react";

import type { ReactNode } from "react";
import type { ProductId } from "@/types/product";

const WishlistContext = createContext<Promise<ProductId[]> | null>(null);

// 상품 카드마다 따로 조회하지 않도록 레이아웃에서 읽은 찜 목록을 함께 씁니다.
export default function WishlistProvider({
  productIdsPromise,
  children,
}: {
  productIdsPromise: Promise<ProductId[]>;
  children: ReactNode;
}) {
  return <WishlistContext value={productIdsPromise}>{children}</WishlistContext>;
}

// NOTE: 목록이 도착할 때까지 멈추므로 Suspense 안에서 사용합니다.
export function useWishlistProductIds(): ProductId[] {
  const productIdsPromise = use(WishlistContext);

  if (!productIdsPromise) {
    throw new Error("useWishlistProductIds는 WishlistProvider 안에서만 사용할 수 있습니다.");
  }

  return use(productIdsPromise);
}
