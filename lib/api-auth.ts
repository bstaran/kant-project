/**
 * API 라우트에서 "로그인했는지 / 관리자인지" 확인하는 함수
 *
 * 로그인 세션은 팀원이 만든 lib/auth.ts 의 getSessionUser() 를 그대로 씁니다.
 * 라우트 맨 처음에 requireMemberId() / requireAdminId() 를 부르면,
 * 조건에 맞지 않을 때 ApiError(401/403)를 던져서 그 뒤 코드는 실행되지 않습니다.
 */
import "server-only";

import { ApiError } from "@/lib/api-error";
import { getSessionUser } from "@/lib/auth";

import type { MemberId } from "@/types/member";

/**
 * 로그인한 회원만 통과. 아니면 401.
 * 사용자 API(패키지, 주문)가 맨 처음에 부릅니다.
 */
export async function requireMemberId(): Promise<MemberId> {
  const user = await getSessionUser();

  if (!user) {
    throw new ApiError({
      status: 401,
      code: "UNAUTHORIZED",
      message: "로그인이 필요해요.",
    });
  }

  return String(user.id);
}

/**
 * 관리자만 통과. 비로그인이면 401, 일반 회원이면 403.
 * 관리자 주문 API 가 맨 처음에 부릅니다.
 */
export async function requireAdminId(): Promise<MemberId> {
  const user = await getSessionUser();

  if (!user) {
    throw new ApiError({
      status: 401,
      code: "UNAUTHORIZED",
      message: "로그인이 필요해요.",
    });
  }

  if (user.role !== "ADMIN") {
    throw new ApiError({
      status: 403,
      code: "FORBIDDEN",
      message: "관리자만 이용할 수 있어요.",
    });
  }

  return String(user.id);
}
