const STORAGE_KEY = "recentlyViewedProductIds";
const MAX_PRODUCTS = 6;

export function normalizeRecentIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const ids = new Set<string>();
  for (const id of value) {
    if (typeof id === "string" && id.trim() && !id.includes("\0")) {
      ids.add(id);
    }
    if (ids.size === MAX_PRODUCTS) break;
  }
  return [...ids];
}

export function readRecentIds(): string[] {
  try {
    return normalizeRecentIds(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"));
  } catch {
    return [];
  }
}

export function recordRecentProduct(productId: string) {
  const ids = normalizeRecentIds([productId, ...readRecentIds()]);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // 브라우저에서 저장소 사용을 차단해도 상품 상세는 계속 이용할 수 있습니다.
  }
}
