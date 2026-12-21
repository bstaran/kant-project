import ProductList from "@/components/products/product-list";

import {
  parseProductQuery,
  type ProductSearchParams,
} from "@/lib/product-query";

interface SearchPageProps {
  searchParams: Promise<ProductSearchParams>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = await searchParams;
  const params = parseProductQuery(query);

  const keyword = params.keyword ?? "";

  return (
    <ProductList
      params={params}
      pathname="/search"
      title={keyword ? `"${keyword}" 검색 결과` : "전체 상품 검색"}
    />
  );
}
