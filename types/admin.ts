import type { PaginationParams } from "./pagination";
import type { Member } from "./member";
import type { OrderDetail, OrderStatus, OrderSummary } from "./order";
import type { ProductBrand, ProductCategory } from "./product";

export type AdminMemberFilterParams = PaginationParams & {
  q?: string;
};

export type AdminMemberSummary = Pick<
  Member,
  "id" | "name" | "email" | "phone" | "createdAt" | "status"
>;

export type AdminMemberDetail = AdminMemberSummary & {
  address: Member["address"];
  orders: OrderSummary[];
};

export type AdminOrderFilterParams = PaginationParams & {
  status?: OrderStatus;
};

export type AdminOrderDetail = OrderDetail & {
  member: Pick<Member, "id" | "name" | "email">;
};

export type DashboardSummary = {
  memberCount: number;
  productCount: number;
  todayOrderCount: number;
  totalSales: number;
};

export type DailySales = {
  date: string;
  orderCount: number;
  salesAmount: number;
};

export type CategorySales = {
  // 화면 카테고리로 분류할 수 없는 상품의 판매는 "기타"로 묶는다.
  category: ProductCategory | "기타";
  salesAmount: number;
  percentage: number;
};

export type PopularProduct = {
  id: string;
  name: string;
  brand: ProductBrand;
  soldQuantity: number;
};

// 회원들이 현재 자취 패키지에 담아 둔 금액의 카테고리별 배분
export type CategoryBudget = {
  category: CategorySales["category"];
  budgetAmount: number;
  percentage: number;
};

export type BrandComparison = {
  brand: ProductBrand;
  averagePrice: number | null;
  averageRating: number | null;
};

// 관리자 통계에서 집계 결과가 없는 항목은 빈 배열로 반환한다.
export type AdminAnalytics = {
  dailySales: DailySales[];
  categorySales: CategorySales[];
  popularProducts: PopularProduct[];
  brandComparisons: BrandComparison[];
  categoryBudgets: CategoryBudget[];
};
