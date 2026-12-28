import Link from "next/link";

import { Heart, Search, ShoppingBag, UserRound } from "lucide-react";

import Brand from "@/components/common/brand";
import ShopNav from "@/components/common/shop-nav";
import { logoutAction } from "@/app/actions/auth-actions";
import PackageCountBadge from "@/components/package/package-count-badge";
import LoginLink from "@/components/common/login-link";
import { getSessionUser } from "@/lib/auth";
import { pool } from "@/lib/db";
import { getPackage } from "@/lib/package/package-service";

// 개수를 못 읽어도 헤더는 보여야 하므로 실패하면 0으로 둡니다.
async function getPackageItemCount(memberId: string): Promise<number> {
  try {
    return (await getPackage(pool, memberId)).items.length;
  } catch (error) {
    console.error("패키지 개수 조회 실패", error);
    return 0;
  }
}

export default async function Header() {
  const user = await getSessionUser();
  const itemCount = user ? await getPackageItemCount(String(user.id)) : 0;

  return (
    <header className="shop-header">
      <div className="wrap header-row">
        <Brand />
        <ShopNav />
        <form action="/search" role="search" className="search-bar">
          <input
            name="q"
            placeholder="어떤 꿀템을 찾으세요?"
            aria-label="상품 검색"
            maxLength={50}
            required
          />
          <button aria-label="검색">
            <Search size={21} />
          </button>
        </form>
        <div className="user-menu">
          <Link href="/mypage/wishlist" aria-label="찜한 상품">
            <Heart size={24} />
          </Link>
          <Link
            href="/package"
            aria-label={itemCount ? `장바구니, 담긴 상품 수 ${itemCount}` : "장바구니"}
            className="bag"
          >
            <ShoppingBag size={25} />
            <PackageCountBadge key={itemCount} itemCount={itemCount} />
          </Link>
          {user ? (
            <>
              <Link href="/mypage" aria-label={`${user.name}님의 마이페이지`}>
                <UserRound size={24} />
              </Link>
              {user.role === "ADMIN" && <Link href="/admin">관리자</Link>}
              <form action={logoutAction}>
                <button type="submit">로그아웃</button>
              </form>
            </>
          ) : (
            <>
              <LoginLink />
              <Link href="/signup">회원가입</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
