import type { Request, Response } from 'express';
import { fail } from '../utils/response.js';

export function notFound(req: Request, res: Response) {
  return fail(res, `Rota não encontrada: ${req.method} ${req.path}`, {
    status: 404,
    code: 'ROUTE_NOT_FOUND',
  });
}

