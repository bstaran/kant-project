import type { Product, ProductId } from "@/types/product";

export interface RecommendedPackageItem {
  productId: ProductId;
  quantity: number;
}

export interface RecommendedPackage {
  id: number;
  name: string;
  description: string;
  targetBudget: number;
  items: RecommendedPackageItem[];
}

export interface RecommendedPackageDetail extends Omit<
  RecommendedPackage,
  "items"
> {
  items: {
    product: Product;
    quantity: number;
  }[];
  totalPrice: number;
  totalQuantity: number;
  budgetUsage: number;
  isAvailable: boolean;
}
