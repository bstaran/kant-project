// 404 페이지
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[85vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="puppy" aria-hidden="true" />
      <p className="text-sm font-semibold text-gray-500">404</p>
      <h1 className="text-2xl font-bold text-foreground">페이지를 찾을 수 없습니다</h1>
      <p className="text-sm text-gray-500">요청하신 페이지가 존재하지 않거나 이동되었습니다.</p>
      <Link href="/" className="action">
        홈으로 돌아가기
      </Link>
    </main>
  );
}
