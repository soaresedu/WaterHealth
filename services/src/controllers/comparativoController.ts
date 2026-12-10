import type { Request, Response } from 'express';
import * as comparativoService from '../services/comparativoService.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { ok } from '../utils/response.js';

export const get = asyncHandler(async (req: Request, res: Response) => {
  const data = await comparativoService.getComparativo(req.query as Record<string, unknown>);
  return ok(res, data);
});

export const listOpcoes = asyncHandler(async (req: Request, res: Response) => {
  const data = await comparativoService.listOpcoes(req.query as Record<string, unknown>);
  return ok(res, data);
});
