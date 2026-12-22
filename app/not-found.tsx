// 404 페이지
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-sm font-semibold text-gray-500">404</p>
      <h1 className="text-2xl font-bold text-foreground">
        페이지를 찾을 수 없습니다
      </h1>
      <p className="text-sm text-gray-500">
        요청하신 페이지가 존재하지 않거나 이동되었습니다.
      </p>
      <Link
        href="/"
        className="rounded bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-200"
      >
        홈으로 돌아가기
      </Link>
    </main>
  );
}
