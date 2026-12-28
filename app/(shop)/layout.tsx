import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import Brand from "@/components/common/brand";
import Header from "@/components/common/header";

export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="shop-header" />}>
        <Header />
      </Suspense>
      <div className="shop flex-1">{children}</div>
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
