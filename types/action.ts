// Server Action 이 화면에 돌려주는 결과
export type ActionResult<Data = null> =
  | { ok: true; data: Data }
  | { ok: false; status: number; message: string };
