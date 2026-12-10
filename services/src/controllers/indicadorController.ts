import type { Request, Response } from 'express';
import * as indicadorService from '../services/indicadorService.js';
import * as iqaService from '../services/iqaService.js';
import * as mapaService from '../services/mapaService.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { ok } from '../utils/response.js';

export const getIndicadores = asyncHandler(async (req: Request, res: Response) => {
  const data = await indicadorService.getIndicadores(req.query as Record<string, unknown>);
  return ok(res, data);
});

export const getIqa = asyncHandler(async (req: Request, res: Response) => {
  const vRaw = (req.query as Record<string, unknown>).versao;
  const v = vRaw ? parseInt(String(vRaw), 10) : 1;
  const data = await iqaService.getIqa(req.query as Record<string, unknown>, Number.isFinite(v) ? v : 1);
  return ok(res, data);
});

export const getMapa = asyncHandler(async (req: Request, res: Response) => {
  const data = await mapaService.getMapa(req.query as Record<string, unknown>);
  return ok(res, data);
});

