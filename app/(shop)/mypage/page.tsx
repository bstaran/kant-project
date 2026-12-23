import Link from "next/link";
import { requireUser } from "@/lib/auth";

export default async function Mypage() {
  const user = await requireUser("/mypage");

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">마이페이지</h1>

      <section className="mb-8 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">내 정보</h2>
        <p className="text-sm text-gray-700">이메일: {user.email}</p>
        <p className="mt-1 text-sm text-gray-700">권한: {user.role}</p>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">쇼핑 활동</h2>
        <Link
          href="/mypage/orders"
          className="inline-block rounded bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-800"
        >
          주문 내역 보기
        </Link>
      </section>
    </main>
  );
}
