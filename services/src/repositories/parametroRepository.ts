import type { PoolConnection } from 'mysql2/promise';
import { execute, query, queryOne } from '../config/database.js';
import type { Parametro } from '../models/entities.js';

export async function findAll(): Promise<Parametro[]> {
  return query<Parametro>(
    'SELECT id, nome, chave, unidade, created_at FROM parametros ORDER BY nome ASC'
  );
}

export async function findById(id: number): Promise<Parametro | null> {
  return queryOne<Parametro>(
    'SELECT id, nome, chave, unidade FROM parametros WHERE id = ?',
    [id]
  );
}

export async function findByChave(chave: string): Promise<Parametro | null> {
  return queryOne<Parametro>(
    'SELECT id, nome, chave, unidade FROM parametros WHERE chave = ?',
    [chave]
  );
}

export async function upsertByChave(
  input: { nome: string; chave: string; unidade: string | null },
  conn?: PoolConnection
): Promise<number> {
  if (conn) {
    await conn.execute(
      `INSERT INTO parametros (nome, chave, unidade) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE nome = VALUES(nome), unidade = VALUES(unidade)`,
      [input.nome, input.chave, input.unidade]
    );
    const [rows] = await conn.execute('SELECT id FROM parametros WHERE chave = ?', [
      input.chave,
    ]);
    const r = rows as Array<{ id: number }>;
    return r[0]?.id ?? 0;
  }

  await execute(
    `INSERT INTO parametros (nome, chave, unidade) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE nome = VALUES(nome), unidade = VALUES(unidade)`,
    [input.nome, input.chave, input.unidade]
  );
  const r = await queryOne<{ id: number }>('SELECT id FROM parametros WHERE chave = ?', [
    input.chave,
  ]);
  return r ? r.id : 0;
}

