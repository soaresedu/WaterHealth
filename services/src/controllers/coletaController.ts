import type { Request, Response } from 'express';
import * as coletaService from '../services/coletaService.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { BadRequestError } from '../utils/errors.js';
import { ok, withMeta } from '../utils/response.js';

function parseId(id: unknown): number {
  const n = parseInt(String(id), 10);
  if (!Number.isFinite(n)) throw new BadRequestError('id inválido');
  return n;
}

export const listColetas = asyncHandler(async (req: Request, res: Response) => {
  const out = await coletaService.list(req.query as Record<string, unknown>);
  return ok(res, withMeta(out.items, out.meta));
});

export const getColeta = asyncHandler(async (req: Request, res: Response) => {
  const data = await coletaService.getById(parseId(req.params.id));
  return ok(res, data);
});

export const listColetasByPonto = asyncHandler(async (req: Request, res: Response) => {
  const out = await coletaService.listByPonto(
    parseId(req.params.id),
    req.query as Record<string, unknown>
  );
  return ok(res, withMeta(out.items, out.meta));
});

