/**
 * /api/package 라우트 (자취 패키지 전체)
 *
 *   GET    /api/package  → 내 패키지 목록 + 합계 + 목표 예산
 *   POST   /api/package  → 상품 담기       body: { productId, quantity? }
 *   PATCH  /api/package  → 목표 예산 저장  body: { targetBudget }  (null 이면 예산 지우기)
 *   DELETE /api/package  → 전체 비우기
 *
 * 라우트는 "로그인 확인 → 입력 검증 → 서비스 호출 → 응답" 순서로 연결만 하고,
 * 실제 로직은 lib/package/package-service.ts 에 있습니다.
 */
import {
  createErrorResponse,
  createSuccessResponse,
  readJsonBody,
} from "@/lib/api-error";
import { requireMemberId } from "@/lib/api-auth";
import { pool } from "@/lib/db";
import {
  addPackageItem,
  clearPackage,
  getPackage,
  updateTargetBudget,
} from "@/lib/package/package-service";
import {
  parseAddPackageItemInput,
  parseTargetBudgetInput,
} from "@/lib/validation/package-input";

// 내 자취 패키지 목록 + 합계 + 목표 예산
export async function GET() {
  try {
    const memberId = await requireMemberId();
    return createSuccessResponse(await getPackage(pool, memberId));
  } catch (error) {
    return createErrorResponse(error);
  }
}

// 상품 담기 (같은 상품이면 수량 증가)
export async function POST(request: Request) {
  try {
    const memberId = await requireMemberId();
    const input = parseAddPackageItemInput(await readJsonBody(request));
    const item = await addPackageItem(pool, memberId, input);
    return createSuccessResponse(item, 201);
  } catch (error) {
    return createErrorResponse(error);
  }
}

// 목표 예산 설정
export async function PATCH(request: Request) {
  try {
    const memberId = await requireMemberId();
    const targetBudget = parseTargetBudgetInput(await readJsonBody(request));
    return createSuccessResponse({
      targetBudget: await updateTargetBudget(pool, memberId, targetBudget),
    });
  } catch (error) {
    return createErrorResponse(error);
  }
}

// 전체 비우기
export async function DELETE() {
  try {
    const memberId = await requireMemberId();
    return createSuccessResponse({ deletedCount: await clearPackage(pool, memberId) });
  } catch (error) {
    return createErrorResponse(error);
  }
}
