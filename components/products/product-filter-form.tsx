import { PRODUCT_CATEGORIES } from "@/lib/products/product-category";
import { PRODUCT_SORT_LABELS } from "@/lib/validation/product-input";

import type { ProductQuery } from "@/lib/products/product-service";
import type { ProductSort } from "@/types/product";

interface ProductFilterFormProps {
  filter: ProductQuery;
}

const SORT_OPTIONS = Object.entries(PRODUCT_SORT_LABELS) as [ProductSort, string][];

/**
 * 상품 목록 왼쪽 필터 (와이어프레임 2페이지)
 * 브라우저 기본 GET 폼이라 "필터 적용"을 누르면 /products?category=...&w=... 주소로 이동하고,
 * 서버가 그 주소의 조건으로 목록을 다시 그립니다. (자바스크립트 상태 관리가 필요 없음)
 */
export default function ProductFilterForm({ filter }: ProductFilterFormProps) {
  return (
    <form action="/products" className="space-y-6 text-sm">
      {/* 검색어가 있던 상태에서 필터를 바꿔도 검색어가 유지되게 숨겨서 같이 보냅니다. */}
      {filter.q && <input type="hidden" name="q" value={filter.q} />}

      <fieldset>
        <legend className="mb-2 font-semibold">카테고리</legend>
        <div className="space-y-1">
          <label className="flex items-center gap-2">
            <input type="radio" name="category" value="" defaultChecked={!filter.category} />
            전체
          </label>
          {PRODUCT_CATEGORIES.map((category) => (
            <label key={category} className="flex items-center gap-2">
              <input
                type="radio"
                name="category"
                value={category}
                defaultChecked={filter.category === category}
              />
              {category}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="grid gap-1">
        <span className="font-semibold">브랜드</span>
        <select
          name="brand"
          defaultValue={filter.brand ?? ""}
          className="rounded border border-gray-300 px-2 py-1.5"
        >
          <option value="">전체</option>
          <option value="다이소">다이소</option>
          <option value="이케아">이케아</option>
        </select>
      </label>

      <fieldset>
        <legend className="mb-2 font-semibold">치수 필터 · 내 선반 크기</legend>
        <div className="grid gap-2">
          {([
            ["w", "가로 (cm)", filter.w],
            ["d", "깊이 (cm)", filter.d],
            ["h", "높이 (cm)", filter.h],
          ] as const).map(([name, label, value]) => (
            <label key={name} className="grid gap-1">
              {label}
              <input
                type="number"
                name={name}
                min={1}
                step="0.1"
                defaultValue={value ?? ""}
                className="rounded border border-gray-300 px-2 py-1.5"
              />
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-gray-500">세 치수가 모두 들어가는 상품만 보여 줘요</p>
      </fieldset>

      <label className="grid gap-1">
        <span className="font-semibold">정렬</span>
        <select
          name="sort"
          defaultValue={filter.sort}
          className="rounded border border-gray-300 px-2 py-1.5"
        >
          {SORT_OPTIONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <button
        type="submit"
        className="w-full rounded bg-gray-800 py-2 text-white hover:bg-gray-700"
      >
        필터 적용
      </button>
    </form>
  );
}
