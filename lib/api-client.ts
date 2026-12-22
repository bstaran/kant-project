/**
 * 브라우저(클라이언트 컴포넌트)에서 우리 API 를 부르는 공통 함수
 *
 * 서버 응답은 팀 공통 형식 ApiResponse(types/api.ts)입니다.
 *   성공: { success: true, data }        → requestJson 은 data 만 돌려줍니다.
 *   실패: { success: false, error: {...} } → error.message 를 담은 ApiRequestError 를 던집니다.
 * 그래서 화면에서는 try/catch 로 감싸고 catch 에서 error.message 를 그대로 보여 주면 됩니다.
 */
import type { ApiResponse } from "@/types/api";

export class ApiRequestError extends Error {
  readonly status: number;

  constructor({ status, message }: { status: number; message: string }) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

function isApiResponse(value: unknown): value is ApiResponse<unknown> {
  return typeof value === "object" && value !== null && "success" in value;
}

/**
 * API 호출 공통 함수. 예) await requestJson<ShoppingPackage>("/api/package")
 * - body 를 주면 JSON 으로 보내고, 응답의 data 를 돌려줍니다.
 * - 실패 응답이면 서버 메시지를 담은 ApiRequestError 를 던집니다.
 * - cache: "no-store" 로 항상 최신 패키지 상태를 받습니다.
 */
export async function requestJson<Data>(
  url: string,
  { method = "GET", body }: { method?: string; body?: unknown } = {},
): Promise<Data> {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const payload: unknown = await response.json().catch(() => null);

  if (!isApiResponse(payload)) {
    throw new ApiRequestError({
      status: response.status,
      message: "요청을 처리하지 못했어요.",
    });
  }

  if (!payload.success) {
    throw new ApiRequestError({
      status: response.status,
      message: payload.error.message,
    });
  }

  return payload.data as Data;
}

/**
 * catch 한 오류에서 화면에 보여 줄 문장을 꺼냅니다.
 */
export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "요청을 처리하지 못했어요.";
}
