import * as pontoColetaRepository from '../repositories/pontoColetaRepository.js';
import * as rioRepository from '../repositories/rioRepository.js';
import { NotFoundError } from '../utils/errors.js';
import { buildMeta, parsePagination } from '../utils/pagination.js';
import type { PaginationMeta } from '../types/pagination.js';
import type { Rio } from '../models/entities.js';
import type { PontoColetaRow } from '../repositories/pontoColetaRepository.js';

export async function list(query: Record<string, unknown>): Promise<{
  items: PontoColetaRow[];
  meta: PaginationMeta;
}> {
  const { page, limit, offset } = parsePagination(query);
  const filters = {
    rioId: query.rioId,
    minLat: query.minLat,
    maxLat: query.maxLat,
    minLng: query.minLng,
    maxLng: query.maxLng,
  };
  const [items, total] = await Promise.all([
    pontoColetaRepository.findAll(filters, { limit, offset }),
    pontoColetaRepository.countWithFilters(filters),
  ]);
  return { items, meta: buildMeta({ page, limit, total }) };
}

export async function getById(id: number): Promise<PontoColetaRow> {
  const row = await pontoColetaRepository.findById(id);
  if (!row) throw new NotFoundError('Ponto de coleta não encontrado');
  return row;
}

export async function listByRio(
  rioId: number,
  query: Record<string, unknown>
): Promise<{ items: PontoColetaRow[]; rio: Rio; meta: PaginationMeta }> {
  const { page, limit, offset } = parsePagination(query);
  const r = await rioRepository.findById(rioId);
  if (!r) throw new NotFoundError('Rio não encontrado');
  const [items, total] = await Promise.all([
    pontoColetaRepository.findByRioId(rioId, { limit, offset }),
    pontoColetaRepository.countByRio(rioId),
  ]);
  return { items, rio: r, meta: buildMeta({ page, limit, total }) };
}

