interface EmptyStateProps {
  title?: string;
  description?: string;
}

export default function EmptyState({
  title = "상품이 없습니다.",
  description = "검색어나 필터 조건을 변경해 주세요.",
}: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed py-20 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>

      <p className="mt-2 text-sm text-gray-500">{description}</p>
    </div>
  );
}
