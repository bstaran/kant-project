/**
 * 장바구니에 담긴 상품을 지금 주문할 수 있는지 판단하는 규칙
 *
 * 서버(담기, 수량 변경, 주문)와 화면(장바구니, 주문서)이 같은 기준을 쓰도록 한 곳에 모았습니다.
 */
import { MAX_ITEM_QUANTITY } from "@/lib/validation/package-input";

import type { PackageItem } from "@/types/package";
import type { Product } from "@/types/product";

type StockInfo = Pick<Product, "stock" | "status">;

/**
 * 관리자가 품절로 표시했거나, 표시하지 않았더라도 남은 재고가 없으면 품절입니다.
 */
export function isProductSoldOut({ stock, status }: StockInfo): boolean {
  return status !== "ON_SALE" || stock <= 0;
}

/**
 * 한 상품을 담을 수 있는 최대 수량: 남은 재고와 99개 중 작은 값
 */
export function getMaxQuantity(stock: number): number {
  return Math.min(stock, MAX_ITEM_QUANTITY);
}

/**
 * 주문할 수 없는 이유를 돌려줍니다. 주문할 수 있으면 null.
 * NOTE: 담을 때는 재고가 충분했어도 이후 다른 주문으로 재고가 줄 수 있어 수량도 다시 비교합니다.
 */
export function getUnavailableReason({ product, quantity }: PackageItem): string | null {
  if (isProductSoldOut(product)) {
    return "품절";
  }

  if (quantity > product.stock) {
    return `남은 재고 ${product.stock}개 · 수량을 줄여 주세요`;
  }

  return null;
}
