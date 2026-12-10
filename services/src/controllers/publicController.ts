import type { Request, Response } from 'express';
import * as publicMapaService from '../services/publicMapaService.js';
import * as publicQualidadeService from '../services/publicQualidadeService.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { ok } from '../utils/response.js';

export const qualidade = asyncHandler(async (_req: Request, res: Response) => {
  const data = await publicQualidadeService.listarQualidadeCalculada();
  return ok(res, data);
});

export const mapa = asyncHandler(async (req: Request, res: Response) => {
  const data = await publicMapaService.getPublicMapa(req.query as Record<string, unknown>);
  return ok(res, data);
});
