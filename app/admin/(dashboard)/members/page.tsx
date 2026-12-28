import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { toggleMemberStatusAction } from "@/app/actions/admin-member-actions";
import { getAdminMembers } from "@/lib/admin/admin-member-service";
import { pool } from "@/lib/db";
import { requireAdminId } from "@/lib/require-auth";

type SearchParams = Promise<{ q?: string; status?: string }>;

async function MembersTable({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  await requireAdminId();

  const { q = "", status = "" } = await searchParams;
  const members = await getAdminMembers(pool, { q, status });

  return (
    <>
      <form
        action="/admin/members"
        className="mb-6 flex flex-wrap items-center gap-2"
      >
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="이름 또는 이메일 검색"
          className="w-64 rounded border border-gray-300 px-3 py-1.5 text-sm"
        />
        <select
          name="status"
          defaultValue={status}
          className="rounded border border-gray-300 px-3 py-1.5 text-sm"
        >
          <option value="">전체 상태</option>
          <option value="ACTIVE">정상 (ACTIVE)</option>
          <option value="WITHDRAWN">탈퇴 (WITHDRAWN)</option>
        </select>
        <button
          type="submit"
          className="rounded bg-gray-900 px-4 py-1.5 text-sm text-white hover:bg-gray-800"
        >
          검색
        </button>
        {(q || status) && (
          <Link
            href="/admin/members"
            className="rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
          >
            초기화
          </Link>
        )}
      </form>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">이름</th>
              <th className="px-4 py-3 font-medium">이메일</th>
              <th className="px-4 py-3 font-medium">연락처</th>
              <th className="px-4 py-3 font-medium">권한</th>
              <th className="px-4 py-3 font-medium">상태</th>
              <th className="px-4 py-3 font-medium">관리</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {members.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  조건에 맞는 회원이 없습니다.
                </td>
              </tr>
            ) : (
              members.map((member) => {
                const isActive = member.status === "ACTIVE";
                return (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{member.id}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      <Link
                        href={`/admin/members/${member.id}`}
                        className="hover:underline"
                      >
                        {member.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{member.email}</td>
                    <td className="px-4 py-3 text-gray-700">
                      {member.phone ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{member.role}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {member.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <form action={toggleMemberStatusAction}>
                        <input
                          type="hidden"
                          name="memberId"
                          value={member.id}
                        />
                        <input
                          type="hidden"
                          name="nextStatus"
                          value={isActive ? "WITHDRAWN" : "ACTIVE"}
                        />
                        <button
                          type="submit"
                          className={`rounded border px-2.5 py-1 text-xs font-medium ${
                            isActive
                              ? "border-red-200 text-red-600 hover:bg-red-50"
                              : "border-gray-300 text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          {isActive ? "탈퇴 처리" : "복구"}
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function AdminMembersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">회원 관리</h1>
      </div>
      <Suspense fallback={<p className="text-gray-500">불러오는 중이에요.</p>}>
        <MembersTable searchParams={searchParams} />
      </Suspense>
    </main>
  );
}