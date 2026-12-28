import type { ProductReview } from "@/types/review";

// 서버와 브라우저의 시간대가 달라도 같은 날짜가 나오도록 한국 시간으로 고정합니다.
const DATE_FORMAT = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "medium",
  timeZone: "Asia/Seoul",
});

export default function ReviewDate({
  createdAt,
  isEdited,
}: Pick<ProductReview, "createdAt" | "isEdited">) {
  return (
    <span className="text-sm text-gray-600">
      <time dateTime={createdAt}>{DATE_FORMAT.format(new Date(createdAt))}</time>
      {isEdited && " (수정됨)"}
    </span>
  );
}
