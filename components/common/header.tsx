import Link from "next/link";

import { logoutAction } from "@/app/actions/auth-actions";
import PackageCountBadge from "@/components/package/package-count-badge";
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
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-gray-900">
          자취 패키지
        </Link>

        {/* 상품 검색: /search?q=검색어 로 이동 */}
        <form
          action="/search"
          role="search"
          className="mx-4 hidden flex-1 gap-2 sm:flex"
        >
          <input
            name="q"
            placeholder="상품 검색"
            aria-label="상품 검색"
            maxLength={50}
            className="w-full max-w-xs rounded border border-gray-300 px-3 py-1 text-sm"
          />
          <button
            type="submit"
            className="rounded border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-50"
          >
            검색
          </button>
        </form>

        <nav className="flex items-center gap-4 text-sm">
          <Link href="/products" className="text-gray-700 hover:text-gray-900">
            상품 목록
          </Link>

          {user ? (
            <>
              {/* 자취 패키지(장바구니) 링크 + 담긴 상품 개수 배지 */}
              <Link
                href="/package"
                className="inline-flex items-center text-gray-700 hover:text-gray-900"
              >
                장바구니
                <PackageCountBadge itemCount={itemCount} />
              </Link>
              <span className="font-medium text-gray-900">{user.name}님</span>
              <Link
                href="/mypage"
                className="text-gray-700 hover:text-gray-900"
              >
                마이페이지
              </Link>
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin/products"
                  className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700"
                >
                  관리자 페이지
                </Link>
              )}
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded border border-gray-300 px-3 py-1 text-gray-700 hover:bg-gray-50"
                >
                  로그아웃
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-gray-700 hover:text-gray-900">
                로그인
              </Link>
              <Link
                href="/signup"
                className="rounded bg-gray-900 px-3 py-1 text-white hover:bg-gray-800"
              >
                회원가입
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
