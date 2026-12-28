/**
 * 찜한 상품 페이지 /mypage/wishlist
 *
 * 최근에 찜한 순서로 보여 주고, 하트를 다시 누르면 목록에서 빠집니다.
 */
import Link from "next/link";
import { Suspense } from "react";

import ProductGrid from "@/components/products/product-grid";
import { requireUser } from "@/lib/auth";
import { pool } from "@/lib/db";
import { listWishlistProducts } from "@/lib/wishlist/wishlist-service";

async function WishlistSection() {
  const user = await requireUser("/mypage/wishlist");
  const products = await listWishlistProducts(pool, String(user.id));

  if (products.length === 0) {
    return (
      <div className="empty-view">
        <span className="puppy" aria-hidden="true" />
        <p className="font-bold">아직 찜한 상품이 없어요.</p>
        <p className="mt-2 text-sm text-gray-600">
          마음에 드는 상품의 하트를 눌러 모아 보세요.
        </p>
        <Link href="/products" className="mt-5 inline-block font-semibold underline">
          상품 보러 가기
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-4 font-semibold">
        상품 <b className="text-orange-700">{products.length}</b>개
      </p>
      <ProductGrid products={products} />
    </>
  );
}

export default function WishlistPage() {
  return (
    <main className="wrap py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">찜한 상품</h1>
        <Link
          href="/mypage"
          className="text-sm text-gray-600 underline hover:text-gray-900"
        >
          마이페이지로 돌아가기
        </Link>
      </div>
      <Suspense fallback={<p className="text-gray-500">찜한 상품을 불러오는 중이에요.</p>}>
        <WishlistSection />
      </Suspense>
    </main>
  );
}
