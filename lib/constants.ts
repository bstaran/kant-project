import type {
  ProductBrand,
  ProductCategory,
  ProductSort,
} from "@/types/product";

// 상품 브랜드
export const PRODUCT_BRANDS: ProductBrand[] = ["다이소", "이케아"];

// 상품 카테고리
export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "수납함",
  "주방 정리용품",
  "조명",
];

// 상품 정렬 옵션
export const PRODUCT_SORT_OPTIONS: {
  value: ProductSort;
  label: string;
}[] = [
  { value: "latest", label: "기본순" },
  { value: "price-asc", label: "낮은 가격순" },
  { value: "price-desc", label: "높은 가격순" },
  { value: "rating-desc", label: "평점 높은 순" },
];

// 페이지당 상품 개수
export const PRODUCTS_PER_PAGE = 9;
