import type { Product } from "@/types/product";

import ProductCard from "./product-card";

interface ProductGridProps {
  products: Product[];
}

// 상품 카드 그리드 (메인, 목록, 검색 화면 공용)
export default function ProductGrid({ products }: ProductGridProps) {
  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
