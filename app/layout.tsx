import type { Metadata } from "next";

import ToastProvider from "@/components/common/toast-provider";
import { DESIGN_TOKENS } from "@/lib/design-tokens";

import "@fontsource/jua/korean-400.css";
import "pretendard/dist/web/variable/pretendardvariable.css";

import "./globals.css";

export const instant = false;

export const metadata: Metadata = {
  title: "방긋 BANGGOOD | 내 방에 딱 맞는 자취 준비",
  description:
    "다이소와 이케아 리빙 상품을 공간과 예산에 맞춰 내 자취 패키지에 담아 보세요.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" style={DESIGN_TOKENS}>
      <body className="flex min-h-dvh flex-col antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
