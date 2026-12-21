import ProductList from "@/components/products/product-list";

import {
  PRODUCT_BRANDS,
  PRODUCT_CATEGORIES,
  PRODUCT_SORT_OPTIONS,
} from "@/lib/constants";

import type {
  ProductBrand,
  ProductCategory,
  ProductSort,
  ProductFilterParams,
} from "@/types/product";

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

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

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const query = await searchParams;

  const brand = getString(query.brand);
  const category = getString(query.category);
  const sort = getString(query.sort);

  const page = getPositiveNumber(getString(query.page));

  const params: ProductFilterParams = {
    keyword: getString(query.keyword),

    brand: PRODUCT_BRANDS.find((item) => item === brand) as
      | ProductBrand
      | undefined,

    category: PRODUCT_CATEGORIES.find((item) => item === category) as
      | ProductCategory
      | undefined,

    width: getPositiveNumber(getString(query.width)),

    depth: getPositiveNumber(getString(query.depth)),

    height: getPositiveNumber(getString(query.height)),

    sort: (PRODUCT_SORT_OPTIONS.find((option) => option.value === sort)
      ?.value ?? "latest") as ProductSort,

    page: page && Number.isSafeInteger(page) ? page : 1,
  };

  return <ProductList params={params} pathname="/products" title="상품 목록" />;
}
