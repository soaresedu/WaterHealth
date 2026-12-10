import type { Request, Response } from 'express';
import * as pontoService from '../services/pontoService.js';
import * as pontoOverviewService from '../services/pontoOverviewService.js';
import * as pontoHistoricoService from '../services/pontoHistoricoService.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { BadRequestError } from '../utils/errors.js';
import { ok, withMeta } from '../utils/response.js';

function parseId(id: unknown): number {
  const n = parseInt(String(id), 10);
  if (!Number.isFinite(n)) throw new BadRequestError('id inválido');
  return n;
}

export const listPontos = asyncHandler(async (req: Request, res: Response) => {
  const out = await pontoService.list(req.query as Record<string, unknown>);
  return ok(res, withMeta(out.items, out.meta));
});

export const getPonto = asyncHandler(async (req: Request, res: Response) => {
  const data = await pontoService.getById(parseId(req.params.id));
  return ok(res, data);
});

export const getOverview = asyncHandler(async (req: Request, res: Response) => {
  const data = await pontoOverviewService.getOverview(parseId(req.params.id));
  return ok(res, data);
});

export const getHistorico = asyncHandler(async (req: Request, res: Response) => {
  const data = await pontoHistoricoService.getHistorico(parseId(req.params.id));
  return ok(res, data);
});

export const listPontosByRio = asyncHandler(async (req: Request, res: Response) => {
  const out = await pontoService.listByRio(
    parseId(req.params.id),
    req.query as Record<string, unknown>
  );
  return ok(res, {
    rio: { id: out.rio.id, nome: out.rio.nome, slug: out.rio.slug },
    pontos: out.items,
    meta: out.meta,
  });
});

