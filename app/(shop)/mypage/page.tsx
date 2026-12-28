import { Suspense } from "react";
import Link from "next/link";
import ProfileSection from "@/components/mypage/profile-section";
import WithdrawButton from "@/components/mypage/withdraw-button";
import PasswordChangeForm from "@/components/mypage/password-change-form";
import { requireUser } from "@/lib/auth";
import { pool } from "@/lib/db";

type MemberProfile = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  address: string | null;
};

async function MemberInfoSection() {
  const sessionUser = await requireUser("/mypage");

  const result = await pool.query<MemberProfile>(
    `SELECT id, email, name, phone, address
     FROM member
     WHERE id = $1`,
    [sessionUser.id],
  );

  const member = result.rows[0];

  return (
    <ProfileSection
      email={member?.email ?? sessionUser.email}
      initialName={member?.name ?? sessionUser.name}
      initialPhone={member?.phone ?? null}
      initialAddress={member?.address ?? null}
    />
  );
}

export default function Mypage() {
  return (
    <main className="account mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">마이페이지</h1>

      <section className="mb-8 rounded-lg border border-gray-200 bg-white p-6">
        <span className="puppy basket" aria-hidden="true" />
        <h2 className="mb-4 text-lg font-semibold text-gray-900">내 정보</h2>
        <Suspense
          fallback={<p className="text-sm text-gray-500">회원 정보를 불러오는 중...</p>}
        >
          <MemberInfoSection />
        </Suspense>
      </section>

      <section className="mb-8 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">비밀번호 변경</h2>
        <PasswordChangeForm />
      </section>

      <section className="mb-8 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">쇼핑 활동</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/mypage/orders" className="action">
            주문 내역 보기
          </Link>
          <Link href="/mypage/wishlist" className="action action-outline">
            찜한 상품 보기
          </Link>
          <Link href="/mypage/reviews" className="action action-outline">
            내 리뷰 보기
          </Link>
        </div>
      </section>

      <section className="rounded-lg border border-red-200 bg-white p-6">
        <h2 className="mb-2 text-lg font-semibold text-gray-900">회원 탈퇴</h2>
        <p className="mb-4 text-sm text-gray-600">
          탈퇴 시 계정이 비활성화되며 자동으로 로그아웃됩니다.
        </p>
        <WithdrawButton />
      </section>
    </main>
  );
}
