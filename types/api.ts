// 응답 본문과 쿼리는 JSON 직렬화 또는 URL 파싱 후의 값을 기준으로 한다.
export type ApiResponse<Data = null> =
  | { success: true; data: Data }
  | { success: false; error: { message: string; field?: string } };

export type PaginationParams = {
  page?: number;
  limit?: number;
};

export type PaginatedResult<Item> = {
  items: Item[];
  page: number;
  limit: number;
  totalCount: number;
};
