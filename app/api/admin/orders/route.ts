/**
 * /api/admin/orders 라우트 (관리자 전용)
 *
 *   GET /api/admin/orders?status=PAID&page=1&limit=10
 *     status 생략 또는 ALL → 전체, page 기본 1, limit 기본 10(최대 50)
 *
 * 관리자가 아니면 403, 비로그인이면 401 입니다.
 */
import type { NextRequest } from "next/server";

import { listAdminOrders } from "@/lib/admin/admin-order-service";
import { createErrorResponse, createSuccessResponse } from "@/lib/api-error";
import { requireAdminId } from "@/lib/api-auth";
import { pool } from "@/lib/db";
import {
  parseOrderStatusFilter,
  parsePositiveInt,
} from "@/lib/validation/order-input";

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

// ?status=PAID|SHIPPING|DELIVERED|CANCELLED (생략하면 전체), ?page=1&limit=10
export async function GET(request: NextRequest) {
  try {
    await requireAdminId();
    const { searchParams } = request.nextUrl;
    return createSuccessResponse(
      await listAdminOrders(pool, {
        status: parseOrderStatusFilter(searchParams.get("status")),
        page: parsePositiveInt({
          value: searchParams.get("page"),
          fallback: 1,
          max: 10_000,
        }),
        limit: parsePositiveInt({
          value: searchParams.get("limit"),
          fallback: DEFAULT_PAGE_SIZE,
          max: MAX_PAGE_SIZE,
        }),
      }),
    );
  } catch (error) {
    return createErrorResponse(error);
  }
}
