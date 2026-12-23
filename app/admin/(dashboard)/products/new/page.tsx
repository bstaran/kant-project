import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import AdminProductForm from "@/components/admin/admin-product-form";
import { requireAdminId } from "@/lib/require-auth";

async function AdminProductCreateContent() {
  await connection();
  await requireAdminId();

  return <AdminProductForm />;
}

export default function AdminProductCreatePage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-8">
      <nav className="mb-4 text-sm text-gray-500">
        <Link href="/admin/products" className="hover:underline">
          상품 관리
        </Link>
        {" / 상품 등록"}
      </nav>

      <div className="mb-6">
        <h1 className="text-2xl font-bold">신규 상품 등록</h1>

        <p className="mt-2 text-sm text-gray-500">
          새로운 리빙 상품의 정보를 입력해 주세요.
        </p>
      </div>

      <Suspense
        fallback={<p className="text-sm text-gray-500">불러오는 중이에요.</p>}
      >
        <AdminProductCreateContent />
      </Suspense>
    </main>
  );
}
