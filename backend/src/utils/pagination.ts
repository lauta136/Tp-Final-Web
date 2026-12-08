import { z } from "zod";

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1, "page debe ser mayor o igual a 1").default(1),
  limit: z.coerce.number().int().min(1, "limit debe ser mayor o igual a 1").max(100, "limit no puede superar 100").default(10),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export interface Paginated<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export function buildPage<T>(data: T[], total: number, { page, limit }: PaginationQuery): Paginated<T> {
  return {
    data,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}
