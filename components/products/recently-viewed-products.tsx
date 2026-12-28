"use client";

import { useEffect, useState } from "react";

import { getRecentProductsAction } from "@/app/actions/recent-product-actions";
import { readRecentIds, recordRecentProduct } from "@/lib/products/recently-viewed";
import type { Product } from "@/types/product";

import ProductGrid from "./product-grid";

export function RecordProductView({ productId }: { productId: string }) {
  useEffect(() => {
    recordRecentProduct(productId);
  }, [productId]);

  return null;
}

export default function RecentlyViewedProducts() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const ids = readRecentIds();
    if (ids.length === 0) return;

    let active = true;
    getRecentProductsAction(ids)
      .then((result) => {
        if (active && result.ok) setProducts(result.data);
      })
      .catch(() => {
        // 네트워크 오류가 발생해도 다른 메인 섹션은 계속 표시합니다.
      });

    return () => {
      active = false;
    };
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="mb-10">
      <h2 className="mb-4 text-2xl font-bold">최근 본 상품</h2>
      <ProductGrid products={products} />
    </section>
  );
}
