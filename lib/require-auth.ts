/**
 * 로그인/관리자 확인. 서버 컴포넌트와 Server Action 의 맨 처음에 부릅니다.
 * 조건에 맞지 않으면 ServiceError(401/403)를 던져 그 뒤 코드는 실행되지 않습니다.
 */
import "server-only";

import { ServiceError } from "@/lib/service-error";
import { getSessionUser } from "@/lib/auth";

import type { MemberId } from "@/types/member";

/**
 * 로그인한 회원만 통과. 아니면 401.
 * 패키지와 주문 기능이 맨 처음에 부릅니다.
 */
export async function requireMemberId(): Promise<MemberId> {
  const user = await getSessionUser();

  if (!user) {
    throw new ServiceError({
      status: 401,
      code: "UNAUTHORIZED",
      message: "로그인이 필요해요.",
    });
  }

  return String(user.id);
}

/**
 * 관리자만 통과. 비로그인이면 401, 일반 회원이면 403.
 * 관리자 주문 기능이 맨 처음에 부릅니다.
 */
export async function requireAdminId(): Promise<MemberId> {
  const user = await getSessionUser();

  if (!user) {
    throw new ServiceError({
      status: 401,
      code: "UNAUTHORIZED",
      message: "로그인이 필요해요.",
    });
  }

  if (user.role !== "ADMIN") {
    throw new ServiceError({
      status: 403,
      code: "FORBIDDEN",
      message: "관리자만 이용할 수 있어요.",
    });
  }

  return String(user.id);
}
