/**
 * 상품 카테고리 변환
 *
 * 원본 데이터(다이소·이케아)의 카테고리는 "리빙박스/다용도정리함", "주방선반"처럼 잘게 나뉘어 있고,
 * 화면에서는 3가지(수납함 / 주방 정리용품 / 조명)로 묶어서 보여 줍니다.
 * Supabase product.category 에 원본 값이 들어 있든, 이미 묶은 값이 들어 있든 둘 다 처리합니다.
 */
import type { ProductCategory } from "@/types/product";

export const PRODUCT_CATEGORIES: ProductCategory[] = ["수납함", "주방 정리용품", "조명"];

// 화면 카테고리 → 그 안에 들어가는 원본 카테고리 목록 (기존 lib/mock-products.ts 의 분류와 같음)
const RAW_CATEGORIES: Record<ProductCategory, string[]> = {
  수납함: ["리빙박스/다용도정리함", "서류/미디어수납함", "의류수납함", "보조수납함"],
  "주방 정리용품": [
    "주방걸이",
    "주방선반",
    "내부 수납 솔루션 및 부품",
    "벽걸이정리용품",
    "식기수납/건조대",
    "서랍 정리 칸막이",
    "40cm 서랍용 커트러리 정리함",
  ],
  조명: ["스탠드/무드등", "탁상 단스탠드", "LED조명"],
};

export function isProductCategory(value: unknown): value is ProductCategory {
  return PRODUCT_CATEGORIES.some((category) => category === value);
}

/**
 * DB 에 저장된 카테고리 값 → 화면 카테고리. 모르는 값이면 null.
 */
export function toProductCategory(rawCategory: string): ProductCategory | null {
  if (isProductCategory(rawCategory)) {
    return rawCategory;
  }

  const found = PRODUCT_CATEGORIES.find((category) =>
    RAW_CATEGORIES[category].includes(rawCategory),
  );
  return found ?? null;
}

/**
 * 화면 카테고리로 필터링할 때 DB 에서 찾아야 할 값 목록 (묶은 이름 + 원본 이름들)
 */
export function getCategorySearchValues(category: ProductCategory): string[] {
  return [category, ...RAW_CATEGORIES[category]];
}
