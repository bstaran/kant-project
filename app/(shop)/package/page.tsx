/**
 * /package 페이지 (장바구니 = 자취 패키지)
 *
 * 페이지 파일은 제목과 레이아웃만 담당하고, 실제 동작은 PackageBuilder 컴포넌트에 있습니다.
 */
import PackageBuilder from "@/components/package/package-builder";

export default function PackagePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-bold">장바구니</h1>
      <PackageBuilder />
    </main>
  );
}
