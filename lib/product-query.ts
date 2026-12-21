import {
  PRODUCT_BRANDS,
  PRODUCT_CATEGORIES,
  PRODUCT_SORT_OPTIONS,
} from "@/lib/constants";

import type { ProductFilterParams } from "@/types/product";

export type ProductSearchParams = Record<string, string | string[] | undefined>;

function getString(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function getPositiveNumber(value: string | undefined) {
  if (!value?.trim()) {
    return undefined;
  }

  const number = Number(value);

  return Number.isFinite(number) && number > 0 ? number : undefined;
}

export function parseProductQuery(
  query: ProductSearchParams,
): ProductFilterParams {
  const brand = getString(query.brand);
  const category = getString(query.category);
  const sort = getString(query.sort);

  const page = getPositiveNumber(getString(query.page));

  return {
    keyword: getString(query.keyword)?.trim(),

    brand: PRODUCT_BRANDS.find((item) => item === brand),

    category: PRODUCT_CATEGORIES.find((item) => item === category),

    width: getPositiveNumber(getString(query.width)),

    depth: getPositiveNumber(getString(query.depth)),

    height: getPositiveNumber(getString(query.height)),

    sort:
      PRODUCT_SORT_OPTIONS.find((option) => option.value === sort)?.value ??
      "latest",

    page: page && Number.isSafeInteger(page) ? page : 1,
  };
}
