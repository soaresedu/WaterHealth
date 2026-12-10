import type { Request, Response } from 'express';
import * as dashboardService from '../services/dashboardService.js';
import * as dashboardRepository from '../repositories/dashboardRepository.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { ok } from '../utils/response.js';

export const overview = asyncHandler(async (req: Request, res: Response) => {
  const data = await dashboardService.getOverview(req.query as Record<string, unknown>);
  return ok(res, data);
});

export const listRios = asyncHandler(async (_req: Request, res: Response) => {
  const data = await dashboardService.listRios();
  return ok(res, data);
});

export const alertas = asyncHandler(async (req: Request, res: Response) => {
  const filters = {
    dataInicio: req.query.dataInicio,
    dataFim: req.query.dataFim,
    rioId: req.query.rioId,
  };
  const data = await dashboardRepository.findAlertas(filters);
  return ok(res, data);
});
