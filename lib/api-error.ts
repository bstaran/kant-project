/**
 * API 오류 처리 공통 모듈
 *
 * 서비스 코드에서 "이 요청은 이런 이유로 실패"를 표현할 때 ApiError 를 throw 하고,
 * 라우트(route.ts)의 catch 에서 createErrorResponse 로 HTTP 응답으로 바꿉니다.
 *
 * 응답 형태는 팀 공통 타입 ApiResponse(types/api.ts)를 따릅니다.
 *   성공: { "success": true, "data": ... }
 *   실패: { "success": false, "error": { "message": "재고가 부족..." } }
 * 화면은 error.message 를 그대로 보여 주면 됩니다.
 */
import type { ApiResponse } from "@/types/api";

/**
 * 의도한 실패를 표현하는 오류 클래스.
 * status: HTTP 상태 코드(400, 404, 409...), code: 서버 코드와 테스트에서 구분하는 영문 코드,
 * message: 사용자에게 보여 줄 한글 문장, details: 추가 정보(예: 재고 부족 상품 목록)
 * 응답 본문에는 message 만 나가고 code/details 는 서버 안에서만 씁니다.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor({
    status,
    code,
    message,
    details,
  }: {
    status: number;
    code: string;
    message: string;
    details?: unknown;
  }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * 성공 응답을 팀 공통 형식 { success: true, data } 으로 만듭니다.
 */
export function createSuccessResponse<Data>(data: Data, status = 200): Response {
  const body: ApiResponse<Data> = { success: true, data };
  return Response.json(body, { status });
}

/**
 * catch 로 잡은 오류를 { success: false, error: { message } } 응답으로 바꿉니다.
 * ApiError 면 그 상태 코드와 메시지로, 예상하지 못한 오류(DB 끊김 등)면 500 + 일반 안내 문구로 응답합니다.
 * (내부 오류 내용은 서버 로그에만 남기고 사용자에게는 보여 주지 않습니다)
 */
export function createErrorResponse(error: unknown): Response {
  if (error instanceof ApiError) {
    const body: ApiResponse = { success: false, error: { message: error.message } };
    return Response.json(body, { status: error.status });
  }

  console.error("처리하지 못한 API 오류", error);

  const body: ApiResponse = {
    success: false,
    error: { message: "잠시 후 다시 시도해 주세요." },
  };
  return Response.json(body, { status: 500 });
}

/**
 * 요청 본문을 JSON 으로 읽습니다. JSON 이 깨져 있으면 500 대신 400 으로 응답하기 위해 감쌌습니다.
 */
export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError({
      status: 400,
      code: "INVALID_JSON",
      message: "요청 형식이 올바르지 않아요.",
    });
  }
}
