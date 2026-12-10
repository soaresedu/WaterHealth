import * as rioRepository from '../repositories/rioRepository.js';
import { NotFoundError } from '../utils/errors.js';
import { buildMeta, parsePagination } from '../utils/pagination.js';
import type { PaginationMeta } from '../types/pagination.js';
import type { Rio } from '../models/entities.js';

export async function list(query: Record<string, unknown>): Promise<{
  items: Rio[];
  meta: PaginationMeta;
}> {
  const { page, limit, offset } = parsePagination(query);
  const [items, total] = await Promise.all([
    rioRepository.findAll({ limit, offset }),
    rioRepository.countRios(),
  ]);
  return { items, meta: buildMeta({ page, limit, total }) };
}

export async function getById(id: number): Promise<Rio> {
  const row = await rioRepository.findById(id);
  if (!row) throw new NotFoundError('Rio não encontrado');
  return row;
}

