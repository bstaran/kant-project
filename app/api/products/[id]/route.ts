/**
 * GET /api/products/[id]  상품 상세 (로그인 없이 누구나)
 *
 * 상품 id 에 ":" 가 있어서(예: daiso:1024076) 화면에서는 encodeURIComponent 로 인코딩해 부릅니다.
 * 없는 상품이면 404 입니다.
 */
import { createErrorResponse, createSuccessResponse } from "@/lib/api-error";
import { pool } from "@/lib/db";
import { getProduct } from "@/lib/products/product-service";
import { parseProductId } from "@/lib/validation/package-input";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/products/[id]">,
) {
  try {
    const { id } = await params;
    const productId = parseProductId(decodeURIComponent(id));
    return createSuccessResponse(await getProduct(pool, productId));
  } catch (error) {
    return createErrorResponse(error);
  }
}
