import { describe, expect, it } from "vitest";

import { checkShelf, getDimensions } from "@/app/(shop)/products/[id]/dimensions";

describe("선반에 나란히 놓기", () => {
  const box = { width: 44, depth: 33, height: 26 };
  it("세 치수가 정확히 같아도 들어간다", () => {
    expect(checkShelf(box, box)).toEqual({ count: 1, shortages: [] });
  });
  it("부족한 모든 축의 차이를 표시한다", () => {
    expect(checkShelf(box, { width: 10, depth: 32.9, height: 25 })).toEqual({
      count: 0,
      shortages: ["가로 34cm", "깊이 0.1cm", "높이 1cm"],
    });
  });
  it("깊이와 높이에 여분이 있어도 가로 한 줄만 센다", () => {
    expect(
      checkShelf({ ...box, width: 1.1 }, { width: 3.3, depth: 90, height: 80 }).count,
    ).toBe(3);
  });
  it("치수가 없으면 도면과 계산을 생략한다", () => {
    expect(getDimensions({ ...box, depth: null })).toBeNull();
  });
});
