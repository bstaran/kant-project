import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { toggleMemberStatusAction } from "@/app/actions/admin-member-actions";
import { getAdminMemberById } from "@/lib/admin/admin-member-service";
import { pool } from "@/lib/db";
import { requireAdminId } from "@/lib/require-auth";

type Params = Promise<{ id: string }>;

async function MemberDetail({ params }: { params: Params }) {
  await connection();
  await requireAdminId();

  const { id } = await params;
  const member = await getAdminMemberById(pool, id);

  if (!member) {
    notFound();
  }

  const isActive = member.status === "ACTIVE";

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <dl className="grid gap-3 text-sm text-gray-700">
        <div>
          <dt className="inline font-medium text-gray-500">회원 번호: </dt>
          <dd className="inline">{member.id}</dd>
        </div>
        <div>
          <dt className="inline font-medium text-gray-500">이름: </dt>
          <dd className="inline">{member.name}</dd>
        </div>
        <div>
          <dt className="inline font-medium text-gray-500">이메일: </dt>
          <dd className="inline">{member.email}</dd>
        </div>
        <div>
          <dt className="inline font-medium text-gray-500">연락처: </dt>
          <dd className="inline">{member.phone ?? "미등록"}</dd>
        </div>
        <div>
          <dt className="inline font-medium text-gray-500">주소: </dt>
          <dd className="inline">{member.address ?? "미등록"}</dd>
        </div>
        <div>
          <dt className="inline font-medium text-gray-500">권한: </dt>
          <dd className="inline">{member.role}</dd>
        </div>
        <div>
          <dt className="inline font-medium text-gray-500">상태: </dt>
          <dd className="inline font-medium">{member.status}</dd>
        </div>
      </dl>

      <div className="mt-6 flex items-center gap-3">
        <form action={toggleMemberStatusAction}>
          <input type="hidden" name="memberId" value={member.id} />
          <input
            type="hidden"
            name="nextStatus"
            value={isActive ? "WITHDRAWN" : "ACTIVE"}
          />
          <button
            type="submit"
            className={`rounded border px-4 py-2 text-sm font-medium ${
              isActive
                ? "border-red-300 text-red-600 hover:bg-red-50"
                : "border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            {isActive ? "탈퇴 처리" : "계정 복구"}
          </button>
        </form>
        <Link
          href="/admin/members"
          className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          목록으로
        </Link>
      </div>
    </div>
  );
}

export default function AdminMemberDetailPage({ params }: { params: Params }) {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-bold">회원 상세</h1>
      <Suspense fallback={<p className="text-gray-500">불러오는 중이에요.</p>}>
        <MemberDetail params={params} />
      </Suspense>
    </main>
  );
}