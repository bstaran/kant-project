/**
 * 입력값 검증 + 주문 상태 규칙 단위 테스트 (DB 필요 없음)
 */
import { describe, expect, it } from "vitest";

import { canChangeOrderStatus } from "@/lib/order-status";
import {
  parseCreateOrderInput,
  parseOrderId,
  parseOrderStatusFilter,
  parseOrderStatusInput,
  parsePositiveInt,
} from "@/lib/validation/order-input";
import {
  parseAddPackageItemInput,
  parseQuantityInput,
  parseTargetBudgetInput,
} from "@/lib/validation/package-input";
import { parseProductFilter } from "@/lib/validation/product-input";

describe("패키지 입력 검증", () => {
  it("수량을 생략하면 1개로 담는다", () => {
    expect(parseAddPackageItemInput({ productId: " daiso:1 " })).toEqual({
      productId: "daiso:1",
      quantity: 1,
    });
  });

  it.each([0, -1, 1.5, 100, "2", null])("수량 %s 은(는) 거절한다", (quantity) => {
    expect(() => parseQuantityInput({ quantity })).toThrow(/수량/);
  });

  it("상품 id가 없으면 거절한다", () => {
    expect(() => parseAddPackageItemInput({ quantity: 1 })).toThrow();
    expect(() => parseAddPackageItemInput([])).toThrow();
  });

  it("목표 예산은 0 이상 정수 또는 null만 받는다", () => {
    expect(parseTargetBudgetInput({ targetBudget: 50000 })).toBe(50000);
    expect(parseTargetBudgetInput({ targetBudget: 0 })).toBe(0);
    expect(parseTargetBudgetInput({ targetBudget: null })).toBeNull();
    expect(() => parseTargetBudgetInput({ targetBudget: -1 })).toThrow();
    expect(() => parseTargetBudgetInput({ targetBudget: "5만" })).toThrow();
    expect(() => parseTargetBudgetInput({})).toThrow();
  });
});

describe("주문 입력 검증", () => {
  const validBody = {
    productIds: ["daiso:1", "daiso:1", "ikea:2"],
    receiverName: " 송현우 ",
    receiverPhone: "010-1234-5678",
    shippingAddress: "서울시 101호",
  };

  it("공백을 정리하고 중복 상품 id를 합친다", () => {
    expect(parseCreateOrderInput(validBody)).toEqual({
      productIds: ["daiso:1", "ikea:2"],
      receiverName: "송현우",
      receiverPhone: "010-1234-5678",
      shippingAddress: "서울시 101호",
    });
  });

  it("빈 배송지나 연락처는 거절한다", () => {
    expect(() =>
      parseCreateOrderInput({ ...validBody, shippingAddress: "  " }),
    ).toThrow(/주소/);
    expect(() =>
      parseCreateOrderInput({ ...validBody, receiverPhone: "" }),
    ).toThrow(/연락처/);
  });

  it("연락처 형식이 틀리면 거절한다", () => {
    expect(() =>
      parseCreateOrderInput({ ...validBody, receiverPhone: "02-123-4567" }),
    ).toThrow(/형식/);
    expect(
      parseCreateOrderInput({ ...validBody, receiverPhone: "01012345678" })
        .receiverPhone,
    ).toBe("01012345678");
  });

  it("상품 목록을 빈 배열로 보내면 거절하고, 생략하면 패키지 전체(null)로 본다", () => {
    expect(() => parseCreateOrderInput({ ...validBody, productIds: [] })).toThrow();
    const { productIds: _productIds, ...withoutProductIds } = validBody;
    void _productIds;
    expect(parseCreateOrderInput(withoutProductIds).productIds).toBeNull();
  });

  it("관리자는 결제완료(PAID)로 되돌릴 수 없다", () => {
    expect(() => parseOrderStatusInput({ status: "PAID" })).toThrow();
    expect(parseOrderStatusInput({ status: "CANCELLED" })).toBe("CANCELLED");
  });

  it("주문 id와 상태 필터, 페이지 값을 해석한다", () => {
    expect(parseOrderId("12")).toBe("12");
    expect(() => parseOrderId("0")).toThrow();
    expect(() => parseOrderId("abc")).toThrow();
    expect(parseOrderId("9223372036854775807")).toBe("9223372036854775807");
    expect(() => parseOrderId("9223372036854775808")).toThrow();
    expect(parseOrderStatusFilter(null)).toBeNull();
    expect(parseOrderStatusFilter("ALL")).toBeNull();
    expect(parseOrderStatusFilter("SHIPPING")).toBe("SHIPPING");
    expect(() => parseOrderStatusFilter("REFUNDED")).toThrow();
    expect(parsePositiveInt({ value: "0", fallback: 1, max: 50 })).toBe(1);
    expect(parsePositiveInt({ value: "999", fallback: 1, max: 50 })).toBe(50);
  });
});

describe("주문 상태 전이 규칙", () => {
  it.each([
    ["PAID", "SHIPPING", true],
    ["SHIPPING", "DELIVERED", true],
    ["PAID", "CANCELLED", true],
    ["PAID", "DELIVERED", false],
    ["SHIPPING", "PAID", false],
    ["SHIPPING", "CANCELLED", false],
    ["DELIVERED", "CANCELLED", false],
    ["CANCELLED", "PAID", false],
  ] as const)("%s → %s : %s", (current, next, expected) => {
    expect(canChangeOrderStatus(current, next)).toBe(expected);
  });
});

describe("상품 목록 조건 해석", () => {
  it("값이 없으면 최신순 1페이지 12개", () => {
    expect(parseProductFilter({})).toEqual({
      q: undefined,
      brand: undefined,
      category: undefined,
      w: undefined,
      d: undefined,
      h: undefined,
      sort: "latest",
      page: 1,
      limit: 12,
    });
  });

  it("올바른 값은 그대로, 이상한 값은 무시한다", () => {
    expect(
      parseProductFilter({
        q: "  수납 ",
        brand: "이케아",
        category: "조명",
        w: "40.5",
        d: "-3",
        h: "abc",
        sort: "popular",
        page: "2",
        limit: "999",
      }),
    ).toEqual({
      q: "수납",
      brand: "이케아",
      category: "조명",
      w: 40.5,
      d: undefined,
      h: undefined,
      sort: "popular",
      page: 2,
      limit: 48,
    });
    expect(parseProductFilter({ brand: "무인양품", category: "가구", sort: "x" })).toMatchObject({
      brand: undefined,
      category: undefined,
      sort: "latest",
    });
  });
});
