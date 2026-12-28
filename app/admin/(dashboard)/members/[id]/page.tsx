import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { toggleMemberStatusAction } from "@/app/actions/admin-member-actions";
import {
  getAdminMemberById,
  getAdminOrdersByMemberId,
} from "@/lib/admin/admin-member-service";
import { pool } from "@/lib/db";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";
import { requireAdminId } from "@/lib/require-auth";

type Params = Promise<{ id: string }>;

async function MemberDetail({ params }: { params: Params }) {
  await connection();
  await requireAdminId();

  const { id } = await params;
  const [member, orders] = await Promise.all([
    getAdminMemberById(pool, id),
    getAdminOrdersByMemberId(pool, id),
  ]);

  if (!member) {
    notFound();
  }

  const isActive = member.status === "ACTIVE";

  return (
    <div className="space-y-8">
      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">기본 정보</h2>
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
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          주문 내역 ({orders.length}건)
        </h2>

        {orders.length === 0 ? (
          <p className="text-sm text-gray-500">주문 내역이 없습니다.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-2.5 font-medium">주문번호</th>
                  <th className="px-4 py-2.5 font-medium">주문일시</th>
                  <th className="px-4 py-2.5 font-medium">결제 금액</th>
                  <th className="px-4 py-2.5 font-medium">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-medium text-gray-900">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="hover:underline"
                      >
                        #{order.id}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-gray-600">
                      {order.ordered_at.toLocaleString("ko-KR")}
                    </td>
                    <td className="px-4 py-2.5 text-gray-900">
                      {order.total_amount.toLocaleString("ko-KR")}원
                    </td>
                    <td className="px-4 py-2.5 text-gray-700">
                      {ORDER_STATUS_LABELS[order.status] ?? order.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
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