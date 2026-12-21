import type { Member } from "./member";
import type { Product, ProductId } from "./product";

// 회원은 서버 세션으로 식별하고, 패키지 내 항목은 상품 ID로 구분한다.
export type PackageItemParams = {
  itemId: ProductId;
};

export type AddPackageItemRequest = {
  productId: ProductId;
  quantity?: number;
};

export type UpdatePackageItemRequest = {
  quantity: number;
};

export type UpdateBudgetRequest = Pick<Member, "targetBudget">;

export type PackageItem = {
  product: Pick<Product, "id" | "name" | "imageUrl" | "price" | "stock" | "status">;
  quantity: number;
};

export type ShoppingPackage = {
  items: PackageItem[];
  targetBudget: Member["targetBudget"];
  totalAmount: number;
};

// 공식 추천 구성은 회원별 예산과 분리한다.
export type RecommendedPackage = {
  id: string;
  name: string;
  items: PackageItem[];
};

export type CreateRecommendedPackageRequest = {
  name: string;
  items: { productId: ProductId; quantity: number }[];
};

// PATCH /api/admin/recommended-packages에는 동적 경로가 없어 본문으로 대상을 지정한다.
export type UpdateRecommendedPackageRequest = Pick<RecommendedPackage, "id"> &
  (
    | { name: string; items?: CreateRecommendedPackageRequest["items"] }
    | { name?: string; items: CreateRecommendedPackageRequest["items"] }
  );
