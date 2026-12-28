import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { DIMENSIONS } from "@/components/products/dimension-fields";
import { PRODUCT_CATEGORIES } from "@/lib/products/product-category";
import { DEFAULT_PRODUCT_PAGE_SIZE } from "@/lib/validation/product-input";

import type { ProductQuery } from "@/lib/products/product-service";
import type { ProductCategory } from "@/types/product";

const CATEGORY_ART: Record<ProductCategory, string> = {
  수납함: "storage",
  "주방 정리용품": "kitchen",
  조명: "lamp",
};

function productLink(filter: ProductQuery) {
  const query = new URLSearchParams();
  for (const key of ["q", "brand", "category", "w", "d", "h"] as const) {
    if (filter[key] !== undefined) query.set(key, String(filter[key]));
  }
  if (filter.sort !== "latest") query.set("sort", filter.sort);
  if (filter.limit !== DEFAULT_PRODUCT_PAGE_SIZE) query.set("limit", String(filter.limit));
  return query.size ? `/products?${query}` : "/products";
}

export default function CategoryNav({ filter }: { filter: ProductQuery }) {
  return (
    <nav className="categories" aria-label="상품 카테고리">
      {[undefined, ...PRODUCT_CATEGORIES].map((category) => {
        const name = category ?? "전체";
        const art = category ? CATEGORY_ART[category] : "everything";
        return (
          <Link
            key={name}
            href={productLink({ ...filter, category })}
            aria-current={category === filter.category ? "page" : undefined}
            aria-label={name}
          >
            <Image
              src={`/banggut/icons/${art}.webp`}
              alt=""
              width={76}
              height={76}
              unoptimized
            />
            <span>{name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppliedFilters({ filter }: { filter: ProductQuery }) {
  const filters = (
    [
      ["q", filter.q],
      ["brand", filter.brand],
      ...DIMENSIONS.map(
        ([key, name]) =>
          [key, filter[key] ? `${name} ${filter[key]}cm 이하` : undefined] as const,
      ),
    ] as const
  ).filter(([, value]) => value);

  if (filters.length === 0) return null;

  return (
    <nav className="applied-filters" aria-label="적용한 검색 조건">
      {filters.map(([key, label]) => (
        <Link
          key={key}
          href={productLink({ ...filter, [key]: undefined })}
          scroll={false}
          aria-label={`${label} 해제`}
        >
          <span>{label}</span>
          <X aria-hidden="true" size={15} />
        </Link>
      ))}
    </nav>
  );
}
