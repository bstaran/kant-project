/**
 * 서비스 코드에서 "이 요청은 이런 이유로 실패"를 표현하는 오류입니다.
 * status 는 실패 종류(400 입력, 401 비로그인, 403 권한, 404 없음, 409 충돌),
 * message 는 사용자에게 보여 줄 한글 문장입니다.
 */
export class ServiceError extends Error {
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
    this.name = "ServiceError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
