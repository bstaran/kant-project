import Link from "next/link";

import { logoutAction } from "@/app/actions/auth-actions";
import PackageCountBadge from "@/components/package/package-count-badge";
import { getSessionUser } from "@/lib/auth";

export default async function Header() {
  const user = await getSessionUser();

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-gray-900">
          자취 패키지
        </Link>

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
                <PackageCountBadge />
              </Link>
              <span className="font-medium text-gray-900">{user.name}님</span>
              <Link
                href="/mypage"
                className="text-gray-700 hover:text-gray-900"
              >
                마이페이지
              </Link>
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
              <Link
                href="/login"
                className="text-gray-700 hover:text-gray-900"
              >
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