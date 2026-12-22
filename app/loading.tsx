// 로딩 화면
export default function Loading() {
  return (
    <div
      role="status"
      className="flex min-h-[50vh] flex-col items-center justify-center gap-3"
    >
      <span
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-foreground motion-reduce:animate-none"
      />
      <p className="text-sm text-gray-500">불러오는 중입니다...</p>
    </div>
  );
}
