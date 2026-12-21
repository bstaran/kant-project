export type ProductBrand = "다이소" | "이케아";

export type ProductCategory = "수납함" | "주방 정리용품" | "조명";

export type ProductStatus = "ON_SALE" | "SOLD_OUT";

export type ProductSort = "latest" | "price-asc" | "price-desc" | "rating-desc";

// 화면에서 사용하는 상품 타입
export interface Product {
  id: number;
  sourceId: string;
  productCode: string;
  brand: ProductBrand;
  category: ProductCategory;
  name: string;
  price: number;
  rating: number;
  width: number;
  depth: number;
  height: number;
  stock: number;
  status: ProductStatus;
  imageUrl: string;
  sourceUrl: string;
  tags: string[];
  description: string;
  createdAt: string;
}

// 원본 JSON 상품 타입
export interface RawProduct {
  id: string;
  name: string;
  brand: string;
  product_code: string;
  category: string;
  price: number;
  dimensions_cm: {
    w: number;
    d: number;
    h: number;
  };
  rating: number;
  tags: string[];
  image_url: string;
  source_url: string;
}

// 상품 검색 및 필터 조건
export interface ProductFilterParams {
  keyword?: string;
  brand?: ProductBrand;
  category?: ProductCategory;
  width?: number;
  depth?: number;
  height?: number;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}
