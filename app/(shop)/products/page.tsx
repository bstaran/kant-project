import ProductList from "@/components/products/product-list";

import {
  parseProductQuery,
  type ProductSearchParams,
} from "@/lib/product-query";

interface ProductsPageProps {
  searchParams: Promise<ProductSearchParams>;
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const query = await searchParams;
  const params = parseProductQuery(query);

  return <ProductList params={params} pathname="/products" title="상품 목록" />;
}
