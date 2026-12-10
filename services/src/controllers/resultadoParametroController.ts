import type { Request, Response } from 'express';
import * as resultadoParametroService from '../services/resultadoParametroService.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { BadRequestError } from '../utils/errors.js';
import { ok } from '../utils/response.js';

function parseId(id: unknown): number {
  const n = parseInt(String(id), 10);
  if (!Number.isFinite(n)) throw new BadRequestError('id inválido');
  return n;
}

export const listByColeta = asyncHandler(async (req: Request, res: Response) => {
  const data = await resultadoParametroService.listByColeta(parseId(req.params.id));
  return ok(res, data);
});

