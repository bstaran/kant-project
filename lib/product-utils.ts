import type { Product, ProductFilterParams } from "@/types/product";

import { PRODUCTS_PER_PAGE } from "@/lib/constants";

// 상품 검색 및 필터링
export function filterProducts(
  products: Product[],
  params: ProductFilterParams = {},
): Product[] {
  const keyword = params.keyword?.trim().toLowerCase();

  return products.filter((product) => {
    // 키워드 검색
    if (keyword) {
      const searchText = [
        product.name,
        product.brand,
        product.category,
        product.productCode,
        ...product.tags,
      ]
        .join(" ")
        .toLowerCase();

      if (!searchText.includes(keyword)) {
        return false;
      }
    }

    // 브랜드 필터
    if (params.brand && product.brand !== params.brand) {
      return false;
    }

    // 카테고리 필터
    if (params.category && product.category !== params.category) {
      return false;
    }

    // 가로 치수 필터
    if (params.width !== undefined && product.width > params.width) {
      return false;
    }

    // 깊이 치수 필터
    if (params.depth !== undefined && product.depth > params.depth) {
      return false;
    }

    // 높이 치수 필터
    if (params.height !== undefined && product.height > params.height) {
      return false;
    }

    return true;
  });
}

// 상품 정렬
export function sortProducts(
  products: Product[],
  sort: ProductFilterParams["sort"] = "latest",
): Product[] {
  const sortedProducts = [...products];

  switch (sort) {
    case "price-asc":
      return sortedProducts.sort((a, b) => a.price - b.price);

    case "price-desc":
      return sortedProducts.sort((a, b) => b.price - a.price);

    case "rating-desc":
      return sortedProducts.sort((a, b) => b.rating - a.rating);

    case "latest":
    default:
      return sortedProducts.sort((a, b) => {
        const dateA = Date.parse(a.createdAt) || 0;
        const dateB = Date.parse(b.createdAt) || 0;

        return dateB - dateA;
      });
  }
}

// 페이지네이션
export function paginateProducts(
  products: Product[],
  page = 1,
  limit = PRODUCTS_PER_PAGE,
) {
  const pageSize =
    Number.isSafeInteger(limit) && limit > 0 ? limit : PRODUCTS_PER_PAGE;

  const totalCount = products.length;

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const requestedPage = Number.isSafeInteger(page) && page > 0 ? page : 1;

  const currentPage = Math.min(requestedPage, totalPages);

  const startIndex = (currentPage - 1) * pageSize;

  const items = products.slice(startIndex, startIndex + pageSize);

  return {
    items,
    totalCount,
    totalPages,
    currentPage,
    limit: pageSize,
  };
}

// 검색 + 필터 + 정렬 + 페이지네이션 통합
export function getProducts(
  products: Product[],
  params: ProductFilterParams = {},
) {
  const filtered = filterProducts(products, params);

  const sorted = sortProducts(filtered, params.sort);

  return paginateProducts(sorted, params.page, params.limit);
}
