import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { pool } from "@/lib/db";

type MemberProfile = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  address: string | null;
};

// 1. DB 조회(pool.query)와 정보 출력 부분만 별도 컴포넌트로 분리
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
    <dl className="grid gap-2 text-sm text-gray-700">
      <div>
        <dt className="inline font-medium text-gray-500">이름: </dt>
        <dd className="inline">{member?.name ?? sessionUser.name}</dd>
      </div>
      <div>
        <dt className="inline font-medium text-gray-500">이메일: </dt>
        <dd className="inline">{member?.email ?? sessionUser.email}</dd>
      </div>
      <div>
        <dt className="inline font-medium text-gray-500">전화번호: </dt>
        <dd className="inline">{member?.phone ?? "미등록"}</dd>
      </div>
      <div>
        <dt className="inline font-medium text-gray-500">주소: </dt>
        <dd className="inline">{member?.address ?? "미등록"}</dd>
      </div>
    </dl>
  );
}

// 2. 페이지 틀(제목, 쇼핑 활동 링크)은 즉시 보여주고 내 정보만 Suspense로 감싸기
export default function Mypage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">마이페이지</h1>

      <section className="mb-8 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">내 정보</h2>
        <Suspense
          fallback={
            <p className="text-sm text-gray-500">회원 정보를 불러오는 중...</p>
          }
        >
          <MemberInfoSection />
        </Suspense>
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
