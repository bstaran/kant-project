import type { SearchParamsInput } from "@/lib/validation/product-input";

/**
 * 현재 조건을 유지한 채 일부 값만 바꾼 주소를 만듭니다. (페이지 이동 링크용)
 * 예) buildProductQuery({ category: "조명", page: "1" }, { page: 2 }) → "?category=조명&page=2"
 */
export function buildProductQuery(
  current: SearchParamsInput,
  changes: Record<string, string | number | undefined>,
): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(current)) {
    const text = Array.isArray(value) ? value[0] : value;
    if (text) {
      searchParams.set(key, text);
    }
  }

  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === "") {
      searchParams.delete(key);
    } else {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return query === "" ? "" : `?${query}`;
}
