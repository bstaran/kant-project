import { describe, expect, it } from "vitest";

import { getDisplayRating } from "@/lib/products/product-rating";
import { maskAuthorName } from "@/lib/reviews/mask-author-name";
import {
  MAX_REVIEW_LENGTH,
  parseReviewPage,
  parseSaveReviewInput,
} from "@/lib/validation/review-input";

const VALID_INPUT = { productId: "daiso:1", rating: 4, content: "좋아요" };

describe("리뷰 입력값", () => {
  it("내용의 앞뒤 공백을 지우고 통과시킨다", () => {
    expect(parseSaveReviewInput({ ...VALID_INPUT, content: "  좋아요\n" })).toEqual(
      VALID_INPUT,
    );
  });

  it.each([0, 6, 4.5, "5", null, undefined])("별점 %s 은 거절한다", (rating) => {
    expect(() => parseSaveReviewInput({ ...VALID_INPUT, rating })).toThrow("별점");
  });

  it("빈 내용과 너무 긴 내용은 거절한다", () => {
    const parseContent = (content: unknown) =>
      parseSaveReviewInput({ ...VALID_INPUT, content });

    expect(() => parseContent("   ")).toThrow("내용");
    expect(() => parseContent(123)).toThrow("내용");
    expect(() => parseContent("가".repeat(MAX_REVIEW_LENGTH + 1))).toThrow("500자");
    expect(parseContent("가".repeat(MAX_REVIEW_LENGTH)).content).toHaveLength(500);
  });

  it("객체가 아닌 요청은 거절한다", () => {
    expect(() => parseSaveReviewInput(null)).toThrow("요청 형식");
  });

  it("잘못된 페이지 번호는 1페이지로 처리한다", () => {
    expect(parseReviewPage({ page: "3" })).toBe(3);
    for (const page of ["0", "-1", "1.5", "abc", undefined, ["2", "3"]]) {
      expect(parseReviewPage({ page })).toBe(1);
    }
  });
});

describe("리뷰 표시 기준", () => {
  it("작성자 이름을 가린다", () => {
    expect(maskAuthorName("김철수", "ACTIVE")).toBe("김*수");
    expect(maskAuthorName("남궁철수", "ACTIVE")).toBe("남**수");
    expect(maskAuthorName("김철", "ACTIVE")).toBe("김*");
    expect(maskAuthorName("김", "ACTIVE")).toBe("*");
    expect(maskAuthorName("김철수", "WITHDRAWN")).toBe("탈퇴한 회원");
  });

  it("리뷰 평균을 먼저 쓰고 없으면 등록된 평점을 쓴다", () => {
    expect(getDisplayRating({ rating: 4.7, reviewRating: 2 })).toBe(2);
    expect(getDisplayRating({ rating: 4.7, reviewRating: null })).toBe(4.7);
    expect(getDisplayRating({ rating: null, reviewRating: null })).toBeNull();
  });
});
