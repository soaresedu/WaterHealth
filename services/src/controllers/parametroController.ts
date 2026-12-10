import type { Request, Response } from 'express';
import * as parametroService from '../services/parametroService.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { ok } from '../utils/response.js';

export const listParametros = asyncHandler(async (_req: Request, res: Response) => {
  const items = await parametroService.list();
  return ok(res, items);
});

