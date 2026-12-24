/**
 * /checkout 페이지 (주문서)  예) /checkout?items=daiso%3A1024076,ikea%3A123
 *
 * 서버에서 로그인 확인 후, 본인 패키지에서 ?items= 로 고른 상품만 읽어 주문서에 넘깁니다.
 */
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import OrderForm from "@/components/package/order-form";
import { getSessionUser } from "@/lib/auth";
import { pool } from "@/lib/db";
import { getPackage } from "@/lib/package/package-service";

async function CheckoutContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const { items: itemsParam } = await searchParams;
  const selectedIds =
    typeof itemsParam === "string" ? itemsParam.split(",").filter(Boolean) : [];
  const { items } = await getPackage(pool, String(user.id));

  return (
    <OrderForm
      items={items.filter(
        (item) => selectedIds.length === 0 || selectedIds.includes(item.product.id),
      )}
    />
  );
}

export default function PackageOrderPage({ searchParams }: PageProps<"/checkout">) {
  return (
    // NOTE: 다크 모드에서는 기본 글자색이 밝아지므로 배경색과 글자색을 함께 고정합니다.
    <div className="min-h-full flex-1 bg-white text-gray-900">
      <main className="mx-auto w-full max-w-3xl px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold">주문서</h1>
        <Suspense fallback={<p className="text-gray-600">주문서를 불러오는 중이에요.</p>}>
          <CheckoutContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
