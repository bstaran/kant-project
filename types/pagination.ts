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
