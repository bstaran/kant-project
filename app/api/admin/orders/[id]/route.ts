/**
 * /api/admin/orders/[id] 라우트 (관리자 전용)
 *
 *   GET   /api/admin/orders/12 → 주문 상세 (패키지 구성, 수량, 결제 금액, 배송 정보)
 *   PATCH /api/admin/orders/12 → 상태 변경  body: { status: "SHIPPING" | "DELIVERED" | "CANCELLED" }
 *
 * 순서에 맞지 않는 변경(예: 결제완료 → 배송완료)은 409 로 거절됩니다.
 */
import {
  changeOrderStatus,
  getAdminOrder,
} from "@/lib/admin/admin-order-service";
import {
  createErrorResponse,
  createSuccessResponse,
  readJsonBody,
} from "@/lib/api-error";
import { requireAdminId } from "@/lib/api-auth";
import { pool } from "@/lib/db";
import {
  parseOrderId,
  parseOrderStatusInput,
} from "@/lib/validation/order-input";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/admin/orders/[id]">,
) {
  try {
    await requireAdminId();
    const { id } = await params;
    return createSuccessResponse(await getAdminOrder(pool, parseOrderId(id)));
  } catch (error) {
    return createErrorResponse(error);
  }
}

// 상태 변경 (결제완료 → 배송중 → 배송완료) 및 취소(status: "CANCELLED")
export async function PATCH(
  request: Request,
  { params }: RouteContext<"/api/admin/orders/[id]">,
) {
  try {
    await requireAdminId();
    const { id } = await params;
    const orderId = parseOrderId(id);
    const status = parseOrderStatusInput(await readJsonBody(request));
    return createSuccessResponse(await changeOrderStatus(pool, orderId, status));
  } catch (error) {
    return createErrorResponse(error);
  }
}
