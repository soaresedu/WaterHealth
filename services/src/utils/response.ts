import type { Response } from 'express';
import type { ApiErrorResponse, ApiResponse } from '../dtos/apiResponse.js';
import type { PaginationMeta } from '../types/pagination.js';

export function ok<T>(
  res: Response<ApiResponse<T>>,
  data: T,
  status = 200
): Response<ApiResponse<T>> {
  return res.status(status).json({ success: true, data });
}

export function fail(
  res: Response<ApiErrorResponse>,
  message: string,
  options: { status?: number; code?: string; errors?: unknown } = {}
): Response<ApiErrorResponse> {
  const status = options.status ?? 500;
  const code = options.code ?? 'ERROR';
  const body: ApiErrorResponse = { success: false, message, code };
  if (options.errors !== undefined) body.errors = options.errors;
  return res.status(status).json(body);
}

/** Resposta de lista paginada: { items, meta } */
export function withMeta<T>(items: T[], meta: PaginationMeta): {
  items: T[];
  meta: PaginationMeta;
} {
  return { items, meta };
}

