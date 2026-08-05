export type ApiResponse<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: string; code: string };

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
