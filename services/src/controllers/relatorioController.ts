import type { Request, Response } from 'express';
import * as relatorioService from '../services/relatorioService.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { ok } from '../utils/response.js';
import { BadRequestError } from '../utils/errors.js';

export const preview = asyncHandler(async (req: Request, res: Response) => {
  const data = await relatorioService.getPreview(req.query as Record<string, unknown>);
  return ok(res, data);
});

export const exportar = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as {
    formato?: string;
    dataInicio?: string;
    dataFim?: string;
    rioId?: number;
  };
  if (body.formato !== 'csv' && body.formato !== 'xlsx') {
    throw new BadRequestError('formato deve ser csv ou xlsx');
  }
  const file = await relatorioService.exportData({
    formato: body.formato,
    dataInicio: body.dataInicio,
    dataFim: body.dataFim,
    rioId: body.rioId,
  });
  res.setHeader('Content-Type', file.mime);
  res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
  return res.send(file.buffer);
});
