import type { Member } from "./member";
import type { ProductId } from "./product";

export type OrderId = string;
export type OrderStatus = "PAID" | "SHIPPING" | "DELIVERED" | "CANCELLED";

export type ShippingInfo = {
  receiverName: string;
  receiverPhone: string;
  shippingAddress: string;
};

// 주문 품목과 금액은 서버에서 본인 패키지를 조회해 결정한다.
export type CreateOrderRequest = ShippingInfo;

export type OrderItem = {
  productId: ProductId;
  productName: string;
  // 현재 상품 가격과 구분해 주문 당시 단가를 반환한다.
  price: number;
  quantity: number;
};

export type OrderSummary = {
  id: OrderId;
  status: OrderStatus;
  totalAmount: number;
  orderedAt: string;
};

export type OrderDetail = OrderSummary & ShippingInfo & {
  targetBudget: Member["targetBudget"];
  items: OrderItem[];
};

export type UpdateOrderStatusRequest = {
  status: Exclude<OrderStatus, "PAID">;
};
