/**
 * /checkout/complete 페이지 (주문 완료)  예) /checkout/complete?orderId=12
 *
 * Next.js 16 에서 searchParams 는 Promise 라서 await 해야 하고,
 * await 하는 부분을 Suspense 안의 별도 컴포넌트로 분리했습니다.
 */
import { Suspense } from "react";

import OrderComplete from "@/components/package/order-complete";

async function OrderCompleteContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { orderId } = await searchParams;

  if (typeof orderId !== "string" || orderId === "") {
    return <p className="text-center text-gray-500">주문 정보를 찾을 수 없어요.</p>;
  }

  return <OrderComplete orderId={orderId} />;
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
