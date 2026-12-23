/**
 * /package 페이지 (장바구니 = 자취 패키지)
 *
 * 서버에서 로그인 확인 후 DB 에서 패키지를 읽고, 조작은 PackageBuilder 가 담당합니다.
 */
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import PackageBuilder from "@/components/package/package-builder";
import { getSessionUser } from "@/lib/auth";
import { pool } from "@/lib/db";
import { getPackage } from "@/lib/package/package-service";

async function PackageContent() {
  await connection();
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return <PackageBuilder summary={await getPackage(pool, String(user.id))} />;
}

export default function PackagePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-bold">장바구니</h1>
      <Suspense fallback={<p className="text-gray-500">패키지를 불러오는 중이에요.</p>}>
        <PackageContent />
      </Suspense>
    </main>
  );
}
