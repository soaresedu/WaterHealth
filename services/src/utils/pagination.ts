import type { PaginationMeta, PaginationParams } from '../types/pagination.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export function parsePagination(q: Record<string, unknown>): PaginationParams {
  const page = Math.max(
    1,
    parseInt(String((q.page ?? DEFAULT_PAGE) as unknown), 10) || DEFAULT_PAGE
  );
  const limitRaw =
    parseInt(String((q.limit ?? DEFAULT_LIMIT) as unknown), 10) || DEFAULT_LIMIT;
  const limit = Math.min(Math.max(1, limitRaw), MAX_LIMIT);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

export function buildMeta(input: {
  page: number;
  limit: number;
  total: number;
}): PaginationMeta {
  return {
    page: input.page,
    limit: input.limit,
    total: input.total,
    totalPages: Math.max(1, Math.ceil(input.total / input.limit)),
  };
}

