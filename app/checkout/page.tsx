/**
 * /checkout 페이지 (주문서)  예) /checkout?items=daiso%3A1024076,ikea%3A123
 *
 * OrderForm 이 useSearchParams(주소의 ?items=) 를 쓰기 때문에 Suspense 로 감싸야 합니다.
 * (Next.js 16 + cacheComponents 설정에서는 이게 없으면 빌드 오류가 납니다)
 */
import { Suspense } from "react";

import OrderForm from "@/components/package/order-form";

export default function PackageOrderPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-bold">주문서</h1>
      <Suspense fallback={<p className="text-gray-500">주문서를 불러오는 중이에요.</p>}>
        <OrderForm />
      </Suspense>
    </main>
  );
}
