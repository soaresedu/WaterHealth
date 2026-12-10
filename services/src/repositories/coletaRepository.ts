import type { PoolConnection, ResultSetHeader } from 'mysql2/promise';
import { execute, query, queryOne } from '../config/database.js';

export interface ColetaListRow {
  id: number;
  ponto_coleta_id: number;
  data_coleta: Date | string;
  observacoes: string | null;
  created_at: Date | string;
  ponto_identificador?: string;
  rio_id?: number;
  rio_nome?: string;
  identificador?: string;
  latitude?: number | null;
  longitude?: number | null;
  rio_slug?: string;
}

function buildListWhere(filters: {
  dataInicio?: unknown;
  dataFim?: unknown;
  rioId?: unknown;
  pontoId?: unknown;
}) {
  const { dataInicio, dataFim, rioId, pontoId } = filters;
  const clauses: string[] = ['1=1'];
  const params: unknown[] = [];
  if (dataInicio) {
    clauses.push('c.data_coleta >= ?');
    params.push(dataInicio);
  }
  if (dataFim) {
    clauses.push('c.data_coleta <= ?');
    params.push(dataFim);
  }
  if (pontoId) {
    clauses.push('c.ponto_coleta_id = ?');
    params.push(pontoId);
  }
  if (rioId) {
    clauses.push('pc.rio_id = ?');
    params.push(rioId);
  }
  return { where: clauses.join(' AND '), params };
}

const BASE_FROM = `FROM coletas c
  INNER JOIN pontos_coleta pc ON pc.id = c.ponto_coleta_id
  INNER JOIN rios r ON r.id = pc.rio_id`;

export async function findAll(
  filters: Record<string, unknown>,
  paging: { limit: number; offset: number }
): Promise<ColetaListRow[]> {
  const { where, params } = buildListWhere(filters);
  const limit = Math.min(Math.max(1, Math.floor(paging.limit)), 100);
  const offset = Math.max(0, Math.floor(paging.offset));
  return query<ColetaListRow>(
    `SELECT c.id, c.ponto_coleta_id, c.data_coleta, c.observacoes, c.created_at,
            pc.identificador AS ponto_identificador, pc.rio_id, r.nome AS rio_nome
     ${BASE_FROM}
     WHERE ${where}
     ORDER BY c.data_coleta DESC, c.id DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );
}

export async function countWithFilters(filters: Record<string, unknown>): Promise<number> {
  const { where, params } = buildListWhere(filters);
  const row = await queryOne<{ total: number }>(
    `SELECT COUNT(*) AS total ${BASE_FROM} WHERE ${where}`,
    params
  );
  return Number(row?.total) || 0;
}

export async function findById(id: number): Promise<ColetaListRow | null> {
  return queryOne<ColetaListRow>(
    `SELECT c.id, c.ponto_coleta_id, c.data_coleta, c.observacoes, c.created_at,
            pc.identificador, pc.latitude, pc.longitude, pc.rio_id, r.nome AS rio_nome, r.slug AS rio_slug
     ${BASE_FROM}
     WHERE c.id = ?`,
    [id]
  );
}

export async function findByPontoId(
  pontoId: number,
  input: { limit: number; offset: number; dataInicio: unknown; dataFim: unknown }
): Promise<ColetaListRow[]> {
  const clauses: string[] = ['c.ponto_coleta_id = ?'];
  const params: unknown[] = [pontoId];
  if (input.dataInicio) {
    clauses.push('c.data_coleta >= ?');
    params.push(input.dataInicio);
  }
  if (input.dataFim) {
    clauses.push('c.data_coleta <= ?');
    params.push(input.dataFim);
  }
  const w = clauses.join(' AND ');
  const limit = Math.min(Math.max(1, Math.floor(input.limit)), 100);
  const offset = Math.max(0, Math.floor(input.offset));
  return query<ColetaListRow>(
    `SELECT c.id, c.ponto_coleta_id, c.data_coleta, c.observacoes, c.created_at
     FROM coletas c
     WHERE ${w}
     ORDER BY c.data_coleta DESC, c.id DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );
}

export async function countByPonto(
  pontoId: number,
  input: { dataInicio: unknown; dataFim: unknown }
): Promise<number> {
  const clauses: string[] = ['c.ponto_coleta_id = ?'];
  const params: unknown[] = [pontoId];
  if (input.dataInicio) {
    clauses.push('c.data_coleta >= ?');
    params.push(input.dataInicio);
  }
  if (input.dataFim) {
    clauses.push('c.data_coleta <= ?');
    params.push(input.dataFim);
  }
  const w = clauses.join(' AND ');
  const row = await queryOne<{ total: number }>(
    `SELECT COUNT(*) AS total FROM coletas c WHERE ${w}`,
    params
  );
  return Number(row?.total) || 0;
}

export async function insertColeta(
  input: { pontoColetaId: number; dataColeta: string; observacoes: string | null },
  conn?: PoolConnection
): Promise<number> {
  if (conn) {
    const [res] = await conn.execute(
      'INSERT INTO coletas (ponto_coleta_id, data_coleta, observacoes) VALUES (?, ?, ?)',
      [input.pontoColetaId, input.dataColeta, input.observacoes]
    );
    return (res as ResultSetHeader).insertId;
  }
  const res = await execute(
    'INSERT INTO coletas (ponto_coleta_id, data_coleta, observacoes) VALUES (?, ?, ?)',
    [input.pontoColetaId, input.dataColeta, input.observacoes]
  );
  return res.insertId;
}

export async function findColetaIdByPontoAndDate(
  pontoColetaId: number,
  dataColeta: string,
  conn?: PoolConnection
): Promise<{ id: number } | null> {
  if (conn) {
    const [rows] = await conn.execute(
      'SELECT id FROM coletas WHERE ponto_coleta_id = ? AND data_coleta = ?',
      [pontoColetaId, dataColeta]
    );
    const r = rows as Array<{ id: number }>;
    return r[0] ?? null;
  }
  return queryOne<{ id: number }>(
    'SELECT id FROM coletas WHERE ponto_coleta_id = ? AND data_coleta = ?',
    [pontoColetaId, dataColeta]
  );
}

