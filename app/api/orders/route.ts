/**
 * /api/orders 라우트
 *
 *   POST /api/orders → 모의 결제 (선택한 패키지 상품으로 주문 1건 생성)
 *   body: { productIds: string[], receiverName, receiverPhone, shippingAddress }
 *
 * 성공: 201 + 생성된 주문
 * 실패: 400(입력 오류), 401(비로그인), 409(재고 부족 OUT_OF_STOCK / 패키지가 바뀜 PACKAGE_CHANGED)
 */
import {
  createErrorResponse,
  createSuccessResponse,
  readJsonBody,
} from "@/lib/api-error";
import { requireMemberId } from "@/lib/api-auth";
import { pool } from "@/lib/db";
import { createOrder } from "@/lib/orders/order-service";
import { parseCreateOrderInput } from "@/lib/validation/order-input";

// 모의 결제: 선택한 패키지 상품으로 주문 1건 생성
export async function POST(request: Request) {
  try {
    const memberId = await requireMemberId();
    const input = parseCreateOrderInput(await readJsonBody(request));
    const order = await createOrder(pool, memberId, input);
    return createSuccessResponse(order, 201);
  } catch (error) {
    return createErrorResponse(error);
  }
}
