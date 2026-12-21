import Link from "next/link";

import DimensionFilter from "./dimension-filter";

import {
  PRODUCT_BRANDS,
  PRODUCT_CATEGORIES,
  PRODUCT_SORT_OPTIONS,
} from "@/lib/constants";

import type { ProductFilterParams } from "@/types/product";

interface ProductFilterProps {
  params: ProductFilterParams;
  pathname?: string;
}

export default function ProductFilter({
  params,
  pathname = "/products",
}: ProductFilterProps) {
  const resetParams = new URLSearchParams();

  if (params.keyword) {
    resetParams.set("keyword", params.keyword);
  }

  const resetUrl = resetParams.size
    ? `${pathname}?${resetParams.toString()}`
    : pathname;

  return (
    <form
      action={pathname}
      method="GET"
      className="space-y-6 rounded-lg border p-5"
    >
      {params.keyword && (
        <input type="hidden" name="keyword" value={params.keyword} />
      )}

      <fieldset className="space-y-3">
        <legend className="mb-3 font-bold">브랜드</legend>

        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="brand"
            value=""
            defaultChecked={!params.brand}
          />
          전체
        </label>

        {PRODUCT_BRANDS.map((brand) => (
          <label key={brand} className="flex items-center gap-2">
            <input
              type="radio"
              name="brand"
              value={brand}
              defaultChecked={params.brand === brand}
            />
            {brand}
          </label>
        ))}
      </fieldset>

      <hr />

      <fieldset className="space-y-3">
        <legend className="mb-3 font-bold">카테고리</legend>

        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="category"
            value=""
            defaultChecked={!params.category}
          />
          전체
        </label>

        {PRODUCT_CATEGORIES.map((category) => (
          <label key={category} className="flex items-center gap-2">
            <input
              type="radio"
              name="category"
              value={category}
              defaultChecked={params.category === category}
            />
            {category}
          </label>
        ))}
      </fieldset>

      <hr />

      <DimensionFilter
        width={params.width}
        depth={params.depth}
        height={params.height}
      />

      <hr />

      <div>
        <label htmlFor="sort" className="mb-2 block font-bold">
          정렬
        </label>

        <select
          id="sort"
          name="sort"
          defaultValue={params.sort ?? "latest"}
          className="w-full rounded border p-3"
        >
          {PRODUCT_SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="w-full rounded bg-neutral-800 py-3 text-white hover:bg-neutral-700"
      >
        필터 적용
      </button>

      <Link
        href={resetUrl}
        className="block w-full rounded border py-3 text-center hover:bg-gray-50"
      >
        초기화
      </Link>
    </form>
  );
}
