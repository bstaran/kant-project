/**
 * 상품 목록/검색 조건(쿼리스트링) 해석
 *
 * /products?category=수납함&brand=다이소&w=40&sort=price-asc&page=2 처럼 들어온 값을
 * 팀 공통 ProductFilterParams 로 바꿉니다.
 * 목록 화면은 사용자가 주소를 직접 고칠 수도 있으므로, 이상한 값은 오류 대신 "없는 조건"으로 무시합니다.
 */
import { isProductCategory } from "@/lib/products/product-category";

import type { ProductQuery } from "@/lib/products/product-service";
import type { ProductBrand, ProductSort } from "@/types/product";

export const DEFAULT_PRODUCT_PAGE_SIZE = 12;
export const MAX_PRODUCT_PAGE_SIZE = 48;

const PRODUCT_SORTS: ProductSort[] = [
  "latest",
  "price-asc",
  "price-desc",
  "rating-desc",
  "popular",
];

export const PRODUCT_SORT_LABELS: Record<ProductSort, string> = {
  latest: "최신순",
  "price-asc": "낮은 가격순",
  "price-desc": "높은 가격순",
  "rating-desc": "평점 높은 순",
  popular: "인기순",
};

// 검색어가 너무 길면 잘라서 씁니다. (DB 부하와 이상한 입력 방지)
const MAX_KEYWORD_LENGTH = 50;

// URLSearchParams 와 Next.js 페이지의 searchParams 객체를 같은 방식으로 읽기 위한 타입
export type SearchParamsInput = Record<string, string | string[] | undefined>;

function readParam(params: SearchParamsInput, key: string): string | undefined {
  const value = params[key];
  const text = Array.isArray(value) ? value[0] : value;
  const trimmed = text?.trim();
  return trimmed === "" ? undefined : trimmed;
}

function readPositiveNumber(params: SearchParamsInput, key: string): number | undefined {
  const text = readParam(params, key);
  const value = Number(text);
  return text !== undefined && Number.isFinite(value) && value > 0 ? value : undefined;
}

function readBrand(params: SearchParamsInput): ProductBrand | undefined {
  const brand = readParam(params, "brand");
  return brand === "다이소" || brand === "이케아" ? brand : undefined;
}

function readSort(params: SearchParamsInput): ProductSort {
  const sort = readParam(params, "sort");
  return PRODUCT_SORTS.find((item) => item === sort) ?? "latest";
}

function readPositiveInt({
  params,
  key,
  fallback,
  max,
}: {
  params: SearchParamsInput;
  key: string;
  fallback: number;
  max: number;
}): number {
  const value = Number(readParam(params, key));
  return Number.isInteger(value) && value >= 1 ? Math.min(value, max) : fallback;
}

/**
 * 쿼리스트링 → 상품 조회 조건.
 * - q: 검색어, brand: 다이소/이케아, category: 수납함/주방 정리용품/조명
 * - w, d, h: 내 공간 치수(cm). 상품 치수가 이 값 이하인 것만 (세 치수 모두 들어가는 상품)
 * - sort: 기본 최신순, page 기본 1, limit 기본 12 (최대 48)
 */
export function parseProductFilter(params: SearchParamsInput): ProductQuery {
  const category = readParam(params, "category");
  const keyword = readParam(params, "q")?.slice(0, MAX_KEYWORD_LENGTH);

  return {
    q: keyword,
    brand: readBrand(params),
    category: isProductCategory(category) ? category : undefined,
    w: readPositiveNumber(params, "w"),
    d: readPositiveNumber(params, "d"),
    h: readPositiveNumber(params, "h"),
    sort: readSort(params),
    page: readPositiveInt({ params, key: "page", fallback: 1, max: 10_000 }),
    limit: readPositiveInt({
      params,
      key: "limit",
      fallback: DEFAULT_PRODUCT_PAGE_SIZE,
      max: MAX_PRODUCT_PAGE_SIZE,
    }),
  };
}

/**
 * URLSearchParams(라우트 핸들러) → 위 함수가 읽는 객체 모양
 */
export function toSearchParamsInput(searchParams: URLSearchParams): SearchParamsInput {
  return Object.fromEntries(searchParams.entries());
}
