/**
 * GET /api/products  상품 목록 / 검색 (로그인 없이 누구나)
 *
 * 쿼리: q(검색어), brand, category, w/d/h(치수 cm), sort(latest|price-asc|price-desc|rating-desc|popular),
 *       page(기본 1), limit(기본 12)
 * 응답: { success: true, data: { items: Product[], page, limit, totalCount } }
 */
import type { NextRequest } from "next/server";

import { createErrorResponse, createSuccessResponse } from "@/lib/api-error";
import { pool } from "@/lib/db";
import { listProducts } from "@/lib/products/product-service";
import {
  parseProductFilter,
  toSearchParamsInput,
} from "@/lib/validation/product-input";

export async function GET(request: NextRequest) {
  try {
    const filter = parseProductFilter(toSearchParamsInput(request.nextUrl.searchParams));
    return createSuccessResponse(await listProducts(pool, filter));
  } catch (error) {
    return createErrorResponse(error);
  }
}
