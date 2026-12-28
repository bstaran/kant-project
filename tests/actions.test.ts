/**
 * Server Action 테스트 (DB 필요 없음)
 *
 * 로그인/DB/서비스를 가짜(mock)로 바꾸고 권한, 입력 검증, 오류 감춤을 확인합니다.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ServiceError } from "@/lib/service-error";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/db", () => ({ pool: {} }));
vi.mock("@/lib/require-auth", () => ({
  requireMemberId: vi.fn(),
  requireAdminId: vi.fn(),
}));
vi.mock("@/lib/package/package-service", () => ({
  addPackageItem: vi.fn(),
  clearPackage: vi.fn(),
  removePackageItem: vi.fn(),
  updatePackageItemQuantity: vi.fn(),
  updateTargetBudget: vi.fn(),
}));
vi.mock("@/lib/wishlist/wishlist-service", () => ({
  setWishlistItem: vi.fn(),
}));
vi.mock("@/lib/reviews/review-service", () => ({
  deleteReview: vi.fn(),
  saveReview: vi.fn(),
}));
vi.mock("@/lib/admin/admin-order-service", () => ({
  changeOrderStatus: vi.fn(),
}));

const cache = await import("next/cache");
const auth = await import("@/lib/require-auth");
const packageService = await import("@/lib/package/package-service");
const adminService = await import("@/lib/admin/admin-order-service");
const wishlistService = await import("@/lib/wishlist/wishlist-service");
const wishlistActions = await import("@/app/actions/wishlist-actions");
const reviewService = await import("@/lib/reviews/review-service");
const reviewActions = await import("@/app/actions/review-actions");
const packageActions = await import("@/app/actions/package-actions");
const adminActions = await import("@/app/actions/admin-order-actions");

describe("Server Action", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(auth.requireMemberId).mockResolvedValue("1");
    vi.mocked(auth.requireAdminId).mockResolvedValue("99");
  });

  it("로그인하지 않으면 401 결과를 돌려준다", async () => {
    vi.mocked(auth.requireMemberId).mockRejectedValue(
      new ServiceError({ status: 401, code: "UNAUTHORIZED", message: "로그인이 필요해요." }),
    );

    expect(await packageActions.clearPackageAction()).toEqual({
      ok: false,
      status: 401,
      message: "로그인이 필요해요.",
    });
    expect(packageService.clearPackage).not.toHaveBeenCalled();
  });

  it("잘못된 수량은 서비스를 부르지 않는다", async () => {
    const result = await packageActions.addPackageItemAction({
      productId: "daiso:1",
      quantity: 0,
    });

    expect(result).toMatchObject({ ok: false, status: 400 });
    expect(packageService.addPackageItem).not.toHaveBeenCalled();
  });

  it("예상하지 못한 오류는 일반 안내 문구로 감춘다", async () => {
    vi.mocked(packageService.clearPackage).mockRejectedValue(new Error("db down"));
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    expect(await packageActions.clearPackageAction()).toEqual({
      ok: false,
      status: 500,
      message: "잠시 후 다시 시도해 주세요.",
    });
  });

  it("찜 상태를 저장하면 쇼핑몰 레이아웃을 갱신한다", async () => {
    const result = await wishlistActions.setWishlistAction("daiso:1", true);

    expect(result).toEqual({ ok: true, data: null });
    expect(wishlistService.setWishlistItem).toHaveBeenCalledWith({}, "1", {
      productId: "daiso:1",
      isWished: true,
    });
    expect(cache.revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("로그인하지 않으면 찜할 수 없다", async () => {
    vi.mocked(auth.requireMemberId).mockRejectedValue(
      new ServiceError({ status: 401, code: "UNAUTHORIZED", message: "로그인이 필요해요." }),
    );

    const result = await wishlistActions.setWishlistAction("daiso:1", true);

    expect(result).toMatchObject({ ok: false, status: 401 });
    expect(wishlistService.setWishlistItem).not.toHaveBeenCalled();
  });

  it("잘못된 찜 요청은 서비스를 부르지 않는다", async () => {
    for (const [productId, isWished] of [["", true], ["daiso:1", "true"]]) {
      expect(await wishlistActions.setWishlistAction(productId, isWished)).toMatchObject({
        ok: false,
        status: 400,
      });
    }
    expect(wishlistService.setWishlistItem).not.toHaveBeenCalled();
  });

  it("리뷰를 저장하면 평점이 보이는 화면을 갱신한다", async () => {
    const result = await reviewActions.saveReviewAction({
      productId: "daiso:1",
      rating: 5,
      content: " 튼튼해요 ",
    });

    expect(result).toEqual({ ok: true, data: null });
    expect(reviewService.saveReview).toHaveBeenCalledWith({}, "1", {
      productId: "daiso:1",
      rating: 5,
      content: "튼튼해요",
    });
    expect(cache.revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("로그인하지 않으면 리뷰를 저장하거나 삭제할 수 없다", async () => {
    vi.mocked(auth.requireMemberId).mockRejectedValue(
      new ServiceError({ status: 401, code: "UNAUTHORIZED", message: "로그인이 필요해요." }),
    );

    const review = { productId: "daiso:1", rating: 5, content: "좋아요" };
    expect(await reviewActions.saveReviewAction(review)).toMatchObject({ status: 401 });
    expect(await reviewActions.deleteReviewAction("daiso:1")).toMatchObject({ status: 401 });
    expect(reviewService.saveReview).not.toHaveBeenCalled();
    expect(reviewService.deleteReview).not.toHaveBeenCalled();
  });

  it("관리자가 아니면 주문 상태를 바꿀 수 없다", async () => {
    vi.mocked(auth.requireAdminId).mockRejectedValue(
      new ServiceError({ status: 403, code: "FORBIDDEN", message: "관리자만" }),
    );

    const result = await adminActions.changeOrderStatusAction("1", "SHIPPING");

    expect(result).toMatchObject({ ok: false, status: 403 });
    expect(adminService.changeOrderStatus).not.toHaveBeenCalled();
    expect(cache.revalidatePath).not.toHaveBeenCalled();
  });

  it("주문 상태를 바꾸면 관리자 주문 화면을 갱신한다", async () => {
    const result = await adminActions.changeOrderStatusAction("1", "SHIPPING");

    expect(result).toEqual({ ok: true, data: null });
    expect(adminService.changeOrderStatus).toHaveBeenCalledWith({}, "1", "SHIPPING");
    expect(cache.revalidatePath).toHaveBeenCalledWith("/admin/orders", "layout");
  });

  it("다른 관리자가 먼저 바꿔 실패하면(409) 화면을 최신 상태로 갱신한다", async () => {
    vi.mocked(adminService.changeOrderStatus).mockRejectedValue(
      new ServiceError({
        status: 409,
        code: "INVALID_STATUS_TRANSITION",
        message: "바꿀 수 없어요.",
      }),
    );

    const result = await adminActions.changeOrderStatusAction("1", "CANCELLED");

    expect(result).toMatchObject({ ok: false, status: 409 });
    expect(cache.revalidatePath).toHaveBeenCalledWith("/admin/orders", "layout");
  });
});
