/**
 * /api/package/[itemId] 라우트 (패키지 안의 상품 1개)
 *
 *   PATCH  /api/package/daiso%3A1024076  → 수량 변경  body: { quantity }
 *   DELETE /api/package/daiso%3A1024076  → 개별 삭제
 *
 * itemId 자리에는 상품 id 가 들어갑니다. 상품 id 에 ":" 가 있어서
 * 화면에서는 encodeURIComponent 로 인코딩해서 보내고, 여기서 decodeURIComponent 로 풉니다.
 */
import {
  createErrorResponse,
  createSuccessResponse,
  readJsonBody,
} from "@/lib/api-error";
import { requireMemberId } from "@/lib/api-auth";
import { pool } from "@/lib/db";
import {
  removePackageItem,
  updatePackageItemQuantity,
} from "@/lib/package/package-service";
import {
  parseProductId,
  parseQuantityInput,
} from "@/lib/validation/package-input";

// NOTE: package 테이블은 (member_id, product_id)가 키라서 itemId는 상품 id입니다.
export async function PATCH(
  request: Request,
  { params }: RouteContext<"/api/package/[itemId]">,
) {
  try {
    const memberId = await requireMemberId();
    const { itemId } = await params;
    const productId = parseProductId(decodeURIComponent(itemId));
    const quantity = parseQuantityInput(await readJsonBody(request));
    return createSuccessResponse(
      await updatePackageItemQuantity(pool, memberId, { productId, quantity }),
    );
  } catch (error) {
    return createErrorResponse(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: RouteContext<"/api/package/[itemId]">,
) {
  try {
    const memberId = await requireMemberId();
    const { itemId } = await params;
    await removePackageItem(pool, memberId, parseProductId(decodeURIComponent(itemId)));
    return createSuccessResponse(null);
  } catch (error) {
    return createErrorResponse(error);
  }
}
