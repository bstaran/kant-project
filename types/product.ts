import type { PaginationParams } from "./pagination";

export type ProductId = string;

export type ProductBrand = "다이소" | "이케아";

export type ProductCategory = "수납함" | "주방 정리용품" | "조명";

export type ProductStatus = "ON_SALE" | "SOLD_OUT";

export type ProductSort = "latest" | "price-asc" | "price-desc" | "rating-desc" | "popular";

// 원본 상품 ID를 상세 경로와 패키지, 주문에서 공통으로 사용한다.
export type Product = {
  id: ProductId;
  productCode: string;
  brand: ProductBrand;
  category: ProductCategory;
  name: string;
  price: number;
  // 상품에 등록된 평점. 리뷰 평균은 reviewRating 에 따로 담는다.
  rating: number | null;
  reviewRating: number | null;
  reviewCount: number;
  width: number | null;
  depth: number | null;
  height: number | null;
  stock: number;
  status: ProductStatus;
  imageUrl: string | null;
  sourceUrl: string | null;
  tags: string[];
  description: string | null;
  createdAt: string;
};

// 원본 JSON 상품 타입
export type RawProduct = {
  id: ProductId;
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
};

export type ProductFilterParams = PaginationParams & {
  q?: string;
  brand?: ProductBrand;
  category?: ProductCategory;
  w?: number;
  d?: number;
  h?: number;
  sort?: ProductSort;
};

export type CreateProductRequest = Omit<
  Product,
  "createdAt" | "reviewRating" | "reviewCount"
>;

export type UpdateProductRequest = Partial<Omit<CreateProductRequest, "id">>;
