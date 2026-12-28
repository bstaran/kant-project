import type { Product, ProductId } from "./product";

export type ReviewRating = 1 | 2 | 3 | 4 | 5;

// 상품 상세에 공개하는 리뷰. 회원 id 와 실명은 담지 않는다.
export type ProductReview = {
  id: string;
  authorName: string;
  rating: ReviewRating;
  content: string;
  createdAt: string;
  isEdited: boolean;
};

export type ReviewProduct = Pick<Product, "id" | "name" | "imageUrl">;

export type MyReview = Omit<ProductReview, "authorName"> & {
  product: ReviewProduct;
};

export type SaveReviewRequest = {
  productId: ProductId;
  rating: ReviewRating;
  content: string;
};

export type RatingCount = {
  rating: ReviewRating;
  count: number;
};

// NOT_ALLOWED: 배송완료 주문이 없음, WRITABLE: 아직 안 씀, WRITTEN: 이미 씀
export type ReviewEligibility = "NOT_ALLOWED" | "WRITABLE" | "WRITTEN";
