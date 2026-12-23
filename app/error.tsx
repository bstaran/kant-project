// 에러 페이지
"use client";

import { useEffect } from "react";
import Link from "next/link";

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold text-foreground">
        문제가 발생했습니다
      </h1>
      <p className="text-sm text-gray-500">
        일시적인 오류일 수 있습니다. 잠시 후 다시 시도해 주세요.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-200"
        >
          다시 시도
        </button>
        <Link
          href="/"
          className="rounded border border-gray-300 px-4 py-2 text-sm font-semibold text-foreground hover:bg-gray-500/10"
        >
          홈으로 돌아가기
        </Link>
      </div>
    </main>
  );
}
