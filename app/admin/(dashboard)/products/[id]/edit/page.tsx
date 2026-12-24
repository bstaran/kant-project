import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import AdminProductForm from "@/components/admin/admin-product-form";
import { getAdminProduct } from "@/lib/admin/admin-product-service";
import { pool } from "@/lib/db";
import { requireAdminId } from "@/lib/require-auth";
import { ServiceError } from "@/lib/service-error";

async function AdminProductEditContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  await requireAdminId();

  const { id } = await params;

  try {
    const product = await getAdminProduct(pool, decodeURIComponent(id));

    return <AdminProductForm key={product.id} product={product} />;
  } catch (error) {
    if (error instanceof ServiceError && error.status === 404) {
      notFound();
    }

    throw error;
  }
}

export default function AdminProductEditPage({
  params,
}: PageProps<"/admin/products/[id]/edit">) {
  return (
    <main className="mx-auto min-h-screen max-w-4xl bg-white px-6 py-8 text-gray-900">
      <nav className="mb-4 text-sm text-gray-600">
        <Link href="/admin/products" className="hover:underline">
          상품 관리
        </Link>
        {" / 상품 수정"}
      </nav>

      <div className="mb-6">
        <h1 className="text-2xl font-bold">상품 정보 수정</h1>

        <p className="mt-2 text-sm text-gray-600">
          등록된 상품의 정보를 수정할 수 있습니다.
        </p>
      </div>

      <Suspense
        fallback={
          <p className="text-sm text-gray-600">
            상품 정보를 불러오는 중이에요.
          </p>
        }
      >
        <AdminProductEditContent params={params} />
      </Suspense>
    </main>
  );
}
