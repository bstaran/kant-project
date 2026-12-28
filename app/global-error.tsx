// 루트 레이아웃(공통 헤더 포함)에서 난 오류는 error.tsx 가 잡지 못해 별도로 둔다.
"use client";

import { useEffect } from "react";

import { DESIGN_TOKENS } from "@/lib/design-tokens";

import "./globals.css";

type GlobalErrorProps = {
  error: unknown;
  retry: () => void;
};

export default function GlobalError({ error, retry }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="ko" style={DESIGN_TOKENS}>
      <body>
        <title>오류 - 방긋</title>
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
          <span className="puppy" aria-hidden="true" />
          <h1 className="text-2xl font-bold">문제가 발생했습니다</h1>
          <p className="text-sm text-gray-500">
            일시적인 오류일 수 있습니다. 잠시 후 다시 시도해 주세요.
          </p>
          <button type="button" onClick={() => retry()} className="action">
            다시 시도
          </button>
        </main>
      </body>
    </html>
  );
}
