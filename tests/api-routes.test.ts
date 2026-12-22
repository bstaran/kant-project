/**
 * API 라우트 테스트 (DB 필요 없음)
 *
 * 로그인/DB/서비스를 가짜(mock)로 바꾸고, 라우트가 상태 코드(200/201/204/400/401/403/409)와
 * 응답 형태를 올바르게 돌려주는지만 확인합니다.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api-error";

// 라우트는 인증/DB/서비스를 연결만 하므로, 상태 코드와 응답 형태만 확인합니다.
vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({ pool: {} }));
vi.mock("@/lib/api-auth", () => ({
  requireMemberId: vi.fn(),
  requireAdminId: vi.fn(),
}));
vi.mock("@/lib/package/package-service", () => ({
  addPackageItem: vi.fn(),
  clearPackage: vi.fn(),
  getPackage: vi.fn(),
  updateTargetBudget: vi.fn(),
  removePackageItem: vi.fn(),
  updatePackageItemQuantity: vi.fn(),
}));
vi.mock("@/lib/orders/order-service", () => ({
  createOrder: vi.fn(),
  getMemberOrder: vi.fn(),
}));
vi.mock("@/lib/admin/admin-order-service", () => ({
  listAdminOrders: vi.fn(),
  getAdminOrder: vi.fn(),
  changeOrderStatus: vi.fn(),
}));

const auth = await import("@/lib/api-auth");
const packageService = await import("@/lib/package/package-service");
const orderService = await import("@/lib/orders/order-service");
const adminService = await import("@/lib/admin/admin-order-service");
const packageRoute = await import("@/app/api/package/route");
const packageItemRoute = await import("@/app/api/package/[itemId]/route");
const ordersRoute = await import("@/app/api/orders/route");
const adminOrdersRoute = await import("@/app/api/admin/orders/route");
const adminOrderRoute = await import("@/app/api/admin/orders/[id]/route");

function createJsonRequest(method: string, body: unknown): Request {
  return new Request("http://localhost/api", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function createParams<Params>(params: Params) {
  return { params: Promise.resolve(params) };
}

describe("API 라우트", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(auth.requireMemberId).mockResolvedValue("1");
    vi.mocked(auth.requireAdminId).mockResolvedValue("99");
  });

  it("로그인하지 않으면 401", async () => {
    vi.mocked(auth.requireMemberId).mockRejectedValue(
      new ApiError({ status: 401, code: "UNAUTHORIZED", message: "로그인이 필요해요." }),
    );

    const response = await packageRoute.GET();

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      success: false,
      error: { message: "로그인이 필요해요." },
    });
  });

  it("POST /api/package 는 검증 후 201로 담는다", async () => {
    vi.mocked(packageService.addPackageItem).mockResolvedValue({
      productId: "daiso:1",
      quantity: 2,
    });

    const response = await packageRoute.POST(
      createJsonRequest("POST", { productId: "daiso:1", quantity: 2 }),
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      success: true,
      data: { productId: "daiso:1", quantity: 2 },
    });
    expect(packageService.addPackageItem).toHaveBeenCalledWith({}, "1", {
      productId: "daiso:1",
      quantity: 2,
    });
  });

  it("잘못된 JSON이나 수량은 400", async () => {
    const badJson = await packageRoute.POST(
      new Request("http://localhost/api", { method: "POST", body: "{" }),
    );
    const badQuantity = await packageRoute.POST(
      createJsonRequest("POST", { productId: "daiso:1", quantity: 0 }),
    );

    expect(badJson.status).toBe(400);
    expect(badQuantity.status).toBe(400);
    expect(packageService.addPackageItem).not.toHaveBeenCalled();
  });

  it("PATCH /api/package 는 목표 예산을 저장한다", async () => {
    vi.mocked(packageService.updateTargetBudget).mockResolvedValue(30000);

    const response = await packageRoute.PATCH(
      createJsonRequest("PATCH", { targetBudget: 30000 }),
    );

    expect(await response.json()).toEqual({
      success: true,
      data: { targetBudget: 30000 },
    });
  });

  it("예상하지 못한 오류는 500과 일반 안내 문구로 감춘다", async () => {
    vi.mocked(packageService.getPackage).mockRejectedValue(new Error("db down"));
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    const response = await packageRoute.GET();

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      success: false,
      error: { message: "잠시 후 다시 시도해 주세요." },
    });
  });

  it("PATCH/DELETE /api/package/[itemId] 는 인코딩된 상품 id를 풀어 쓴다", async () => {
    vi.mocked(packageService.updatePackageItemQuantity).mockResolvedValue({
      productId: "daiso:1",
      quantity: 5,
    });

    const patchResponse = await packageItemRoute.PATCH(
      createJsonRequest("PATCH", { quantity: 5 }),
      createParams({ itemId: "daiso%3A1" }),
    );
    const deleteResponse = await packageItemRoute.DELETE(
      new Request("http://localhost/api", { method: "DELETE" }),
      createParams({ itemId: "daiso%3A1" }),
    );

    expect(patchResponse.status).toBe(200);
    expect(packageService.updatePackageItemQuantity).toHaveBeenCalledWith({}, "1", {
      productId: "daiso:1",
      quantity: 5,
    });
    expect(deleteResponse.status).toBe(200);
    expect(packageService.removePackageItem).toHaveBeenCalledWith({}, "1", "daiso:1");
  });

  it("POST /api/orders 재고 부족은 409와 안내 문구를 돌려준다", async () => {
    vi.mocked(orderService.createOrder).mockRejectedValue(
      new ApiError({
        status: 409,
        code: "OUT_OF_STOCK",
        message: "재고가 부족해 주문하지 못했어요. 수납 박스 (남은 재고 2개)",
      }),
    );

    const response = await ordersRoute.POST(
      createJsonRequest("POST", {
        productIds: ["daiso:1"],
        receiverName: "송현우",
        receiverPhone: "010-1234-5678",
        shippingAddress: "주소",
      }),
    );

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      success: false,
      error: { message: "재고가 부족해 주문하지 못했어요. 수납 박스 (남은 재고 2개)" },
    });
    expect(orderService.createOrder).toHaveBeenCalledWith({}, "1", {
      productIds: ["daiso:1"],
      receiverName: "송현우",
      receiverPhone: "010-1234-5678",
      shippingAddress: "주소",
    });
  });

  it("관리자가 아니면 관리자 주문 API는 403", async () => {
    vi.mocked(auth.requireAdminId).mockRejectedValue(
      new ApiError({ status: 403, code: "FORBIDDEN", message: "관리자만" }),
    );
    const { NextRequest } = await import("next/server");

    const response = await adminOrdersRoute.GET(
      new NextRequest("http://localhost/api/admin/orders"),
    );

    expect(response.status).toBe(403);
    expect(adminService.listAdminOrders).not.toHaveBeenCalled();
  });

  it("GET /api/admin/orders 는 상태와 페이지를 넘긴다", async () => {
    vi.mocked(adminService.listAdminOrders).mockResolvedValue({
      items: [],
      totalCount: 0,
      page: 2,
      limit: 10,
    });
    const { NextRequest } = await import("next/server");

    await adminOrdersRoute.GET(
      new NextRequest("http://localhost/api/admin/orders?status=SHIPPING&page=2"),
    );

    expect(adminService.listAdminOrders).toHaveBeenCalledWith({}, {
      status: "SHIPPING",
      page: 2,
      limit: 10,
    });
  });

  it("PATCH /api/admin/orders/[id] 잘못된 상태 값은 400", async () => {
    const response = await adminOrderRoute.PATCH(
      createJsonRequest("PATCH", { status: "REFUNDED" }),
      createParams({ id: "1" }),
    );

    expect(response.status).toBe(400);
    expect(adminService.changeOrderStatus).not.toHaveBeenCalled();
  });
});
