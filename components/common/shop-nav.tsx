"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function ShopNav() {
  const path = usePathname();
  const shopping = path.startsWith("/products") || path === "/search";

  return (
    <nav aria-label="쇼핑 메뉴" className="shop-links">
      <Link href="/" aria-current={path === "/" ? "page" : undefined}>
        홈
      </Link>
      <Link href="/products" aria-current={shopping ? "page" : undefined}>
        전체 상품
      </Link>
      <Link href="/#packages">추천 패키지</Link>
      <Link href="/#new">신상품</Link>
    </nav>
  );
}
