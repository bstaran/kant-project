/**
 * /api/orders/[id] 라우트
 *
 *   GET /api/orders/12 → 주문 완료 화면용 주문 조회 (주문번호, 구성 상품, 결제 금액)
 *
 * 내 주문이 아니면 404 를 돌려줍니다. (남의 주문이 "있다는 사실"도 알려 주지 않기 위해 403 대신 404)
 */
import { createErrorResponse, createSuccessResponse } from "@/lib/api-error";
import { requireMemberId } from "@/lib/api-auth";
import { pool } from "@/lib/db";
import { getMemberOrder } from "@/lib/orders/order-service";
import { parseOrderId } from "@/lib/validation/order-input";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/orders/[id]">,
) {
  try {
    const memberId = await requireMemberId();
    const { id } = await params;
    return createSuccessResponse(
      await getMemberOrder(pool, memberId, parseOrderId(id)),
    );
  } catch (error) {
    return createErrorResponse(error);
  }
}
