import * as coletaRepository from '../repositories/coletaRepository.js';
import * as pontoColetaRepository from '../repositories/pontoColetaRepository.js';
import { NotFoundError } from '../utils/errors.js';
import { buildMeta, parsePagination } from '../utils/pagination.js';
import type { PaginationMeta } from '../types/pagination.js';
import type { ColetaListRow } from '../repositories/coletaRepository.js';

function normalizeDateFilters(q: Record<string, unknown>) {
  return {
    dataInicio: (q.dataInicio as string | undefined) || null,
    dataFim: (q.dataFim as string | undefined) || null,
    rioId: (q.rioId as string | undefined) || null,
    pontoId: (q.pontoId as string | undefined) || null,
  };
}

export async function list(q: Record<string, unknown>): Promise<{
  items: ColetaListRow[];
  meta: PaginationMeta;
}> {
  const { page, limit, offset } = parsePagination(q);
  const filters = normalizeDateFilters(q);
  const [items, total] = await Promise.all([
    coletaRepository.findAll(filters, { limit, offset }),
    coletaRepository.countWithFilters(filters),
  ]);
  return { items, meta: buildMeta({ page, limit, total }) };
}

export async function getById(id: number): Promise<ColetaListRow> {
  const row = await coletaRepository.findById(id);
  if (!row) throw new NotFoundError('Coleta não encontrada');
  return row;
}

export async function listByPonto(
  pontoId: number,
  q: Record<string, unknown>
): Promise<{ items: ColetaListRow[]; meta: PaginationMeta }> {
  const p = await pontoColetaRepository.findById(pontoId);
  if (!p) throw new NotFoundError('Ponto de coleta não encontrado');

  const { page, limit, offset } = parsePagination(q);
  const dataInicio = (q.dataInicio as string | undefined) || null;
  const dataFim = (q.dataFim as string | undefined) || null;
  const [items, total] = await Promise.all([
    coletaRepository.findByPontoId(pontoId, {
      limit,
      offset,
      dataInicio,
      dataFim,
    }),
    coletaRepository.countByPonto(pontoId, { dataInicio, dataFim }),
  ]);
  return { items, meta: buildMeta({ page, limit, total }) };
}

