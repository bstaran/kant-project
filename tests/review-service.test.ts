/**
 * 리뷰 기능 테스트 (실제 Postgres 사용)
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { getBrandComparisons } from "@/lib/admin/admin-analytics-service";
import { getProduct, listProducts, listProductsByIds } from "@/lib/products/product-service";
import {
  deleteReview,
  getRatingCounts,
  getReviewEligibility,
  listMyReviews,
  listProductReviews,
  listWritableProducts,
  REVIEW_PAGE_SIZE,
  saveReview,
} from "@/lib/reviews/review-service";

import type { ReviewRating } from "@/types/review";

import {
  createTestPool,
  hasTestDatabase,
  insertMember,
  insertOrder,
  insertProduct,
  resetDatabase,
} from "./helpers/test-db";

const pool = createTestPool();

describe.skipIf(!hasTestDatabase)("리뷰 서비스", () => {
  let memberId: string;

  // 배송완료 주문이 있는 새 회원으로 리뷰를 남깁니다.
  async function writeReviewAsNewMember(rating: ReviewRating, name = "김철수") {
    const reviewerId = await insertMember(pool, { name });
    await insertOrder(pool, { memberId: reviewerId, productIds: ["box"] });
    await saveReview(pool, reviewerId, { productId: "box", rating, content: `${rating}점` });
    return reviewerId;
  }

  beforeEach(async () => {
    await resetDatabase(pool);
    memberId = await insertMember(pool, { name: "김철수" });
    await insertProduct(pool, { id: "box", price: 1000, rating: 4.7 });
    await insertProduct(pool, { id: "lamp", price: 2000, rating: 4.5 });
    await insertProduct(pool, { id: "shelf", price: 3000 });
  });

  afterAll(async () => {
    await pool.end();
  });

  it.each(["PAID", "SHIPPING", "CANCELLED"] as const)(
    "%s 주문만 있으면 리뷰를 쓸 수 없다",
    async (status) => {
      await insertOrder(pool, { memberId, productIds: ["box"], status });

      await expect(
        saveReview(pool, memberId, { productId: "box", rating: 5, content: "좋아요" }),
      ).rejects.toMatchObject({ status: 403 });
      expect(await getReviewEligibility(pool, memberId, "box")).toBe("NOT_ALLOWED");
      expect(await listWritableProducts(pool, memberId)).toEqual([]);
    },
  );

  it("다른 회원의 배송완료 주문으로는 리뷰를 쓸 수 없다", async () => {
    const otherMemberId = await insertMember(pool, { name: "이웃" });
    await insertOrder(pool, { memberId: otherMemberId, productIds: ["box"] });

    await expect(
      saveReview(pool, memberId, { productId: "box", rating: 5, content: "좋아요" }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it("다시 저장하면 리뷰를 늘리지 않고 고친다", async () => {
    await insertOrder(pool, { memberId, productIds: ["box"] });
    expect(await getReviewEligibility(pool, memberId, "box")).toBe("WRITABLE");

    await saveReview(pool, memberId, { productId: "box", rating: 5, content: "좋아요" });
    expect(await getReviewEligibility(pool, memberId, "box")).toBe("WRITTEN");
    expect(await listMyReviews(pool, memberId)).toMatchObject([{ isEdited: false }]);

    await saveReview(pool, memberId, { productId: "box", rating: 2, content: "아쉬워요" });
    expect(await listMyReviews(pool, memberId)).toMatchObject([
      { rating: 2, content: "아쉬워요", isEdited: true, product: { id: "box" } },
    ]);
  });

  it("작성할 상품을 최근 주문 순서로 한 번씩만 보여 준다", async () => {
    await insertOrder(pool, { memberId, productIds: ["box"], orderedAt: "2026-12-01" });
    await insertOrder(pool, { memberId, productIds: ["lamp"], orderedAt: "2026-12-02" });
    await insertOrder(pool, {
      memberId,
      productIds: ["box", "shelf"],
      orderedAt: "2026-12-03",
    });
    await saveReview(pool, memberId, { productId: "shelf", rating: 4, content: "좋아요" });

    const products = await listWritableProducts(pool, memberId);
    expect(products.map((product) => product.id)).toEqual(["box", "lamp"]);
  });

  it("본인 리뷰만 삭제한다", async () => {
    const reviewerId = await writeReviewAsNewMember(5);

    await expect(deleteReview(pool, memberId, "box")).rejects.toMatchObject({ status: 404 });
    expect(await listMyReviews(pool, reviewerId)).toHaveLength(1);

    await deleteReview(pool, reviewerId, "box");
    expect(await listMyReviews(pool, reviewerId)).toEqual([]);
    expect(await getReviewEligibility(pool, reviewerId, "box")).toBe("WRITABLE");
  });

  it("리뷰 목록에 실명과 회원 id 를 담지 않는다", async () => {
    const withdrawnId = await writeReviewAsNewMember(3, "박영희");
    await pool.query("UPDATE member SET status = 'WITHDRAWN' WHERE id = $1", [withdrawnId]);
    await writeReviewAsNewMember(5);

    const { items } = await listProductReviews(pool, {
      productId: "box",
      page: 1,
      totalCount: 2,
    });
    expect(items.map((review) => review.authorName)).toEqual(["김*수", "탈퇴한 회원"]);
    expect(JSON.stringify(items)).not.toMatch(/김철수|박영희|member/);
  });

  it("리뷰를 최신순으로 나누고 넘치는 페이지는 마지막 페이지로 맞춘다", async () => {
    for (let index = 0; index <= REVIEW_PAGE_SIZE; index += 1) {
      await writeReviewAsNewMember(index === 0 ? 1 : 5);
    }
    const totalCount = REVIEW_PAGE_SIZE + 1;

    const first = await listProductReviews(pool, { productId: "box", page: 1, totalCount });
    expect(first.items).toHaveLength(REVIEW_PAGE_SIZE);

    const last = await listProductReviews(pool, { productId: "box", page: 99, totalCount });
    expect(last.page).toBe(2);
    expect(last.items.map((review) => review.rating)).toEqual([1]);
  });

  it("별점별 개수를 5점부터 빠짐없이 돌려준다", async () => {
    await writeReviewAsNewMember(5);
    await writeReviewAsNewMember(5);
    await writeReviewAsNewMember(2);

    const counts = await getRatingCounts(pool, "box");
    expect(counts.map(({ rating, count }) => [rating, count])).toEqual([
      [5, 2],
      [4, 0],
      [3, 0],
      [2, 1],
      [1, 0],
    ]);
  });

  it("리뷰 평균과 개수를 상품에 붙이고 등록된 평점은 그대로 둔다", async () => {
    await writeReviewAsNewMember(5);
    await writeReviewAsNewMember(4);
    await writeReviewAsNewMember(4);

    const expected = { id: "box", rating: 4.7, reviewRating: 4.3, reviewCount: 3 };
    expect(await getProduct(pool, "box")).toMatchObject(expected);
    expect(await listProductsByIds(pool, ["box"])).toMatchObject([expected]);
    expect(await getProduct(pool, "lamp")).toMatchObject({
      rating: 4.5,
      reviewRating: null,
      reviewCount: 0,
    });
  });

  it("평점순 정렬과 브랜드 통계도 리뷰 평균을 먼저 쓴다", async () => {
    await writeReviewAsNewMember(1);

    const { items, totalCount } = await listProducts(pool, {
      sort: "rating-desc",
      page: 1,
      limit: 12,
    });
    expect(items.map((product) => product.id)).toEqual(["lamp", "box", "shelf"]);
    expect(totalCount).toBe(3);

    // (box 리뷰 1.0 + lamp 등록 평점 4.5) / 2, 평점이 없는 shelf 는 제외
    expect(await getBrandComparisons(pool)).toMatchObject([
      { brand: "다이소", averagePrice: 2000, averageRating: 2.75 },
      { brand: "이케아", averageRating: null },
    ]);
  });
});
