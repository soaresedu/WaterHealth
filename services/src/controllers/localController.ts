import type { Request, Response } from 'express';
import * as localService from '../services/localService.js';
import * as homeService from '../services/homeService.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { ok } from '../utils/response.js';

export const getHome = asyncHandler(async (_req: Request, res: Response) => {
  const data = await homeService.getHome();
  return ok(res, data);
});

export const getLocal = asyncHandler(async (req: Request, res: Response) => {
  const coordKey = decodeURIComponent(String(req.params.coordKey));
  const data = await localService.getLocalByCoordKey(coordKey);
  return ok(res, data);
});
