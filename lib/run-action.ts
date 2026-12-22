import "server-only";

import { ServiceError } from "@/lib/service-error";

import type { ActionResult } from "@/types/action";

/**
 * Server Action 의 공통 오류 처리.
 * 의도한 실패는 메시지를 돌려주고, 그 밖의 오류는 서버 로그에만 남깁니다.
 * NOTE: redirect() 는 오류를 던지는 방식이라 work 안에서 부르지 않습니다.
 */
export async function runAction<Data>(
  work: () => Promise<Data>,
): Promise<ActionResult<Data>> {
  try {
    return { ok: true, data: await work() };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { ok: false, status: error.status, message: error.message };
    }

    console.error("처리하지 못한 오류", error);
    return { ok: false, status: 500, message: "잠시 후 다시 시도해 주세요." };
  }
}
