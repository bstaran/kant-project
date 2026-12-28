// 로딩 화면
export default function Loading() {
  return (
    <div role="status" className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <span aria-hidden="true" className="puppy basket" />
      <p className="text-sm text-gray-500">잠시만 기다려 주세요</p>
    </div>
  );
}
