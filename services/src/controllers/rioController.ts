import type { Request, Response } from 'express';
import * as rioService from '../services/rioService.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { BadRequestError } from '../utils/errors.js';
import { ok, withMeta } from '../utils/response.js';

function parseId(id: unknown): number {
  const n = parseInt(String(id), 10);
  if (!Number.isFinite(n)) throw new BadRequestError('id inválido');
  return n;
}

export const listRios = asyncHandler(async (req: Request, res: Response) => {
  const out = await rioService.list(req.query as Record<string, unknown>);
  return ok(res, withMeta(out.items, out.meta));
});

export const getRio = asyncHandler(async (req: Request, res: Response) => {
  const data = await rioService.getById(parseId(req.params.id));
  return ok(res, data);
});

