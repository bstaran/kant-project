/**
 * /checkout/complete 페이지 (주문 완료)  예) /checkout/complete?orderId=12
 *
 * Next.js 16 에서 searchParams 는 Promise 라서 await 해야 하고,
 * await 하는 부분을 Suspense 안의 별도 컴포넌트로 분리했습니다.
 */
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import OrderComplete from "@/components/package/order-complete";
import { getSessionUser } from "@/lib/auth";
import { pool } from "@/lib/db";
import { getMemberOrder } from "@/lib/orders/order-service";
import { ServiceError } from "@/lib/service-error";
import { parseOrderId } from "@/lib/validation/order-input";

// 본인 주문이 아니거나 없으면 null
async function findMemberOrder(memberId: string, orderId: string) {
  try {
    return await getMemberOrder(pool, memberId, parseOrderId(orderId));
  } catch (error) {
    if (error instanceof ServiceError) {
      return null;
    }
    throw error;
  }
}

async function OrderCompleteContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const { orderId } = await searchParams;
  const order =
    typeof orderId === "string" ? await findMemberOrder(String(user.id), orderId) : null;

  if (!order) {
    return <p className="text-center text-gray-500">주문 정보를 찾을 수 없어요.</p>;
  }

  return <OrderComplete order={order} />;
}

export default function OrderCompletePage({
  searchParams,
}: PageProps<"/checkout/complete">) {
  return (
    <main className="px-6 py-12">
      <Suspense fallback={<p className="text-center text-gray-500">불러오는 중이에요.</p>}>
        <OrderCompleteContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
