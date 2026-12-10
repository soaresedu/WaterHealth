import type { PoolConnection } from 'mysql2/promise';
import { execute, query, queryOne } from '../config/database.js';
import type { Rio } from '../models/entities.js';

export async function findAll(input: {
  limit: number;
  offset: number;
}): Promise<Rio[]> {
  const limit = Math.min(Math.max(1, Math.floor(input.limit)), 100);
  const offset = Math.max(0, Math.floor(input.offset));
  return query<Rio>(
    `SELECT id, nome, slug, created_at, updated_at
     FROM rios
     ORDER BY nome ASC
     LIMIT ${limit} OFFSET ${offset}`
  );
}

/** Lista completa para selects (sem paginação). */
export async function findAllForSelect(): Promise<
  Array<Pick<Rio, 'id' | 'nome' | 'slug'>>
> {
  return query<Pick<Rio, 'id' | 'nome' | 'slug'>>(
    `SELECT id, nome, slug FROM rios ORDER BY nome ASC`
  );
}

export async function countRios(): Promise<number> {
  const row = await queryOne<{ total: number }>('SELECT COUNT(*) AS total FROM rios');
  return Number(row?.total) || 0;
}

export async function findById(id: number): Promise<Rio | null> {
  return queryOne<Rio>(
    'SELECT id, nome, slug, created_at, updated_at FROM rios WHERE id = ?',
    [id]
  );
}

export async function upsertRioBySlug(
  input: { nome: string; slug: string },
  conn?: PoolConnection
): Promise<number> {
  if (conn) {
    await conn.execute(
      `INSERT INTO rios (nome, slug) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE nome = VALUES(nome), updated_at = CURRENT_TIMESTAMP(3)`,
      [input.nome, input.slug]
    );
    const [rows] = await conn.execute('SELECT id FROM rios WHERE slug = ?', [
      input.slug,
    ]);
    const r = rows as Array<{ id: number }>;
    return r[0]?.id ?? 0;
  }

  await execute(
    `INSERT INTO rios (nome, slug) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE nome = VALUES(nome), updated_at = CURRENT_TIMESTAMP(3)`,
    [input.nome, input.slug]
  );
  const r = await queryOne<{ id: number }>('SELECT id FROM rios WHERE slug = ?', [
    input.slug,
  ]);
  return r ? r.id : 0;
}

export async function ensureRio(
  nome: string,
  slug: string | null,
  conn?: PoolConnection
): Promise<number> {
  return upsertRioBySlug({ nome, slug: slug || nomeToSlug(nome) }, conn);
}

export function nomeToSlug(s: string): string {
  return (
    String(s)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 200) || 'rio'
  );
}

