import type { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger.js';
import { AppError } from '../utils/errors.js';
import { fail } from '../utils/response.js';

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  if (res.headersSent) return;

  if (err instanceof AppError) {
    return fail(res, err.message, {
      status: err.status,
      code: err.code,
      errors: err.details,
    });
  }

  logger.error({ err, path: req.path, method: req.method }, 'Erro não tratado');
  return fail(res, 'Erro interno do servidor', {
    status: 500,
    code: 'INTERNAL',
  });
}

