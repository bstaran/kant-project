import type { PackageItem } from "@/types/package";

// 패키지 한 줄의 금액(가격 × 수량). 장바구니와 주문서 화면이 같이 씁니다.
export function getLineTotal(item: PackageItem): number {
  return item.product.price * item.quantity;
}
