/**
 * 장바구니 상품을 주문할 수 있는지 판단하는 규칙 테스트 (DB 없이 실행)
 */
import { describe, expect, it } from "vitest";

import {
  getMaxQuantity,
  getUnavailableReason,
  isProductSoldOut,
} from "@/lib/package/package-item-availability";

import type { PackageItem } from "@/types/package";

function createItem(
  quantity: number,
  product: Partial<PackageItem["product"]> = {},
): PackageItem {
  return {
    product: {
      id: "daiso:1",
      name: "수납 박스",
      imageUrl: null,
      price: 5000,
      stock: 30,
      status: "ON_SALE",
      ...product,
    },
    quantity,
  };
}

describe("장바구니 상품 주문 가능 여부", () => {
  it("관리자가 품절로 표시했거나 재고가 0이면 품절이다", () => {
    expect(isProductSoldOut({ stock: 30, status: "ON_SALE" })).toBe(false);
    expect(isProductSoldOut({ stock: 30, status: "SOLD_OUT" })).toBe(true);
    expect(isProductSoldOut({ stock: 0, status: "ON_SALE" })).toBe(true);
  });

  it("최대 수량은 남은 재고와 99개 중 작은 값이다", () => {
    expect(getMaxQuantity(30)).toBe(30);
    expect(getMaxQuantity(200)).toBe(99);
  });

  it("주문할 수 없는 이유를 알려 주고, 주문할 수 있으면 null 이다", () => {
    expect(getUnavailableReason(createItem(30))).toBeNull();
    expect(getUnavailableReason(createItem(31))).toContain("남은 재고 30개");
    expect(getUnavailableReason(createItem(1, { status: "SOLD_OUT" }))).toBe("품절");
  });
});
