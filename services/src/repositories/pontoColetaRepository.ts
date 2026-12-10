import type { PoolConnection } from 'mysql2/promise';
import { execute, query, queryOne } from '../config/database.js';

export interface PontoColetaRow {
  id: number;
  rio_id: number;
  identificador: string;
  latitude: number | null;
  longitude: number | null;
  created_at?: Date | string;
  updated_at?: Date | string;
  rio_nome?: string;
  rio_slug?: string;
}

function buildPontoWhere(filters: {
  rioId?: unknown;
  minLat?: unknown;
  maxLat?: unknown;
  minLng?: unknown;
  maxLng?: unknown;
}) {
  const { rioId, minLat, maxLat, minLng, maxLng } = filters;
  const clauses: string[] = ['1=1'];
  const params: unknown[] = [];
  if (rioId != null && rioId !== '') {
    clauses.push('p.rio_id = ?');
    params.push(rioId);
  }
  if (minLat != null && minLat !== '') {
    clauses.push('p.latitude >= ?');
    params.push(minLat);
  }
  if (maxLat != null && maxLat !== '') {
    clauses.push('p.latitude <= ?');
    params.push(maxLat);
  }
  if (minLng != null && minLng !== '') {
    clauses.push('p.longitude >= ?');
    params.push(minLng);
  }
  if (maxLng != null && maxLng !== '') {
    clauses.push('p.longitude <= ?');
    params.push(maxLng);
  }
  return { where: clauses.join(' AND '), params };
}

export async function findAll(
  filters: Record<string, unknown>,
  paging: { limit: number; offset: number }
): Promise<PontoColetaRow[]> {
  const { where, params } = buildPontoWhere(filters);
  const limit = Math.min(Math.max(1, Math.floor(paging.limit)), 100);
  const offset = Math.max(0, Math.floor(paging.offset));
  return query<PontoColetaRow>(
    `SELECT p.id, p.rio_id, p.identificador, p.latitude, p.longitude, p.created_at, p.updated_at,
            r.nome AS rio_nome, r.slug AS rio_slug
     FROM pontos_coleta p
     INNER JOIN rios r ON r.id = p.rio_id
     WHERE ${where}
     ORDER BY p.id ASC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );
}

export async function countWithFilters(filters: Record<string, unknown>): Promise<number> {
  const { where, params } = buildPontoWhere(filters);
  const row = await queryOne<{ total: number }>(
    `SELECT COUNT(*) AS total
     FROM pontos_coleta p
     WHERE ${where}`,
    params
  );
  return Number(row?.total) || 0;
}

export async function findById(id: number): Promise<PontoColetaRow | null> {
  return queryOne<PontoColetaRow>(
    `SELECT p.id, p.rio_id, p.identificador, p.latitude, p.longitude, p.created_at, p.updated_at,
            r.nome AS rio_nome, r.slug AS rio_slug
     FROM pontos_coleta p
     INNER JOIN rios r ON r.id = p.rio_id
     WHERE p.id = ?`,
    [id]
  );
}

export async function findByRioId(
  rioId: number,
  paging: { limit: number; offset: number }
): Promise<PontoColetaRow[]> {
  const limit = Math.min(Math.max(1, Math.floor(paging.limit)), 100);
  const offset = Math.max(0, Math.floor(paging.offset));
  return query<PontoColetaRow>(
    `SELECT p.id, p.rio_id, p.identificador, p.latitude, p.longitude, p.created_at, p.updated_at
     FROM pontos_coleta p
     WHERE p.rio_id = ?
     ORDER BY p.identificador ASC
     LIMIT ${limit} OFFSET ${offset}`,
    [rioId]
  );
}

export async function countByRio(rioId: number): Promise<number> {
  const row = await queryOne<{ total: number }>(
    'SELECT COUNT(*) AS total FROM pontos_coleta WHERE rio_id = ?',
    [rioId]
  );
  return Number(row?.total) || 0;
}

export async function upsertPonto(
  input: {
    rioId: number;
    identificador: string;
    latitude: number | null;
    longitude: number | null;
  },
  conn?: PoolConnection
): Promise<number> {
  if (conn) {
    await conn.execute(
      `INSERT INTO pontos_coleta (rio_id, identificador, latitude, longitude)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         latitude = COALESCE(VALUES(latitude), latitude),
         longitude = COALESCE(VALUES(longitude), longitude),
         updated_at = CURRENT_TIMESTAMP(3)`,
      [input.rioId, input.identificador, input.latitude, input.longitude]
    );
    const [rows] = await conn.execute(
      'SELECT id FROM pontos_coleta WHERE rio_id = ? AND identificador = ?',
      [input.rioId, input.identificador]
    );
    const r = rows as Array<{ id: number }>;
    return r[0]?.id ?? 0;
  }

  await execute(
    `INSERT INTO pontos_coleta (rio_id, identificador, latitude, longitude)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       latitude = COALESCE(VALUES(latitude), latitude),
       longitude = COALESCE(VALUES(longitude), longitude),
       updated_at = CURRENT_TIMESTAMP(3)`,
    [input.rioId, input.identificador, input.latitude, input.longitude]
  );
  const r = await queryOne<{ id: number }>(
    'SELECT id FROM pontos_coleta WHERE rio_id = ? AND identificador = ?',
    [input.rioId, input.identificador]
  );
  return r ? r.id : 0;
}

