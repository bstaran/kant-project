export type ProductBrand = "다이소" | "이케아";

export type ProductCategory = "수납함" | "주방 정리용품" | "조명";

export type ProductStatus = "ON_SALE" | "SOLD_OUT";

export type ProductSort = "latest" | "price-asc" | "price-desc" | "rating-desc";

export interface Product {
  id: number;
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
  description: string;
  createdAt: string;
}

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
