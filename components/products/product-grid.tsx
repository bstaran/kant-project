import type { Product } from "@/types/product";

import ProductCard from "./product-card";

interface ProductGridProps {
  products: Product[];
}

// 상품 카드 3열 그리드 (메인, 목록, 검색 화면 공용)
export default function ProductGrid({ products }: ProductGridProps) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
