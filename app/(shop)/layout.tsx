import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import Brand from "@/components/common/brand";
import Header from "@/components/common/header";
import WishlistProvider from "@/components/wishlist/wishlist-provider";
import { getSessionUser } from "@/lib/auth";
import { pool } from "@/lib/db";
import { getWishlistProductIds } from "@/lib/wishlist/wishlist-service";
import type { ProductId } from "@/types/product";

// 찜 목록을 못 읽어도 쇼핑은 할 수 있어야 하므로 실패하면 빈 목록으로 둡니다.
async function getSessionWishlistIds(): Promise<ProductId[]> {
  const user = await getSessionUser();
  if (!user) return [];

  try {
    return await getWishlistProductIds(pool, String(user.id));
  } catch (error) {
    console.error("찜 목록 조회 실패", error);
    return [];
  }
}

export default function ShopLayout({ children }: { children: ReactNode }) {
  // NOTE: await 하면 화면 전체가 찜 조회를 기다리므로 Promise 그대로 넘깁니다.
  const wishlistIdsPromise = getSessionWishlistIds();

  return (
    <>
      <Suspense fallback={<div className="shop-header" />}>
        <Header />
      </Suspense>
      <WishlistProvider productIdsPromise={wishlistIdsPromise}>
        <div className="shop flex-1">{children}</div>
      </WishlistProvider>
      <footer className="shop-footer">
        <div className="wrap flex flex-wrap items-center gap-5">
          <Brand />
          <span>© BANGGOOD</span>
          <Link href="/products" className="ml-auto">
            전체 상품
          </Link>
          <Link href="/mypage/orders">주문 내역</Link>
        </div>
      </footer>
    </>
  );
}
