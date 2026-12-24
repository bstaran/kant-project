/**
 * 관리자 통계 조회 기간(?days=) 해석 테스트
 */
import { describe, expect, it } from "vitest";

import { parseAnalyticsDays } from "@/lib/validation/analytics-input";

describe("parseAnalyticsDays", () => {
  it("선택지에 있는 기간을 그대로 쓴다", () => {
    expect(parseAnalyticsDays("7")).toBe(7);
    expect(parseAnalyticsDays("30")).toBe(30);
  });

  it.each([undefined, "", "0", "-7", "15", "30.0", "abc", ["30", "7"]])(
    "없거나 잘못된 값(%j)이면 7일을 쓴다",
    (value) => {
      expect(parseAnalyticsDays(value)).toBe(7);
    },
  );
});
