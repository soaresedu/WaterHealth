import type { PoolConnection } from 'mysql2/promise';
import type { ExecuteValues } from 'mysql2';
import { query } from '../config/database.js';

export interface ResultadoParametroRow {
  id: number;
  coleta_id: number;
  parametro_id: number;
  valor: number | string;
  parametro_nome: string;
  parametro_chave: string;
  unidade: string | null;
}

export async function findByColetaId(coletaId: number): Promise<ResultadoParametroRow[]> {
  return query<ResultadoParametroRow>(
    `SELECT r.id, r.coleta_id, r.parametro_id, r.valor,
            p.nome AS parametro_nome, p.chave AS parametro_chave, p.unidade
     FROM resultados_parametros r
     INNER JOIN parametros p ON p.id = r.parametro_id
     WHERE r.coleta_id = ?
     ORDER BY p.nome ASC`,
    [coletaId]
  );
}

export async function insertBatch(
  conn: PoolConnection,
  batch: Array<{ coletaId: number; parametroId: number; valor: number }>
): Promise<number> {
  if (!batch.length) return 0;
  const values = batch.map(() => '(?, ?, ?)').join(',');
  const params: unknown[] = batch.flatMap((b) => [b.coletaId, b.parametroId, b.valor]);
  const [res] = await conn.execute(
    `INSERT INTO resultados_parametros (coleta_id, parametro_id, valor) VALUES ${values}
     ON DUPLICATE KEY UPDATE valor = VALUES(valor)`,
    params as unknown as ExecuteValues
  );
  return (res as { affectedRows: number }).affectedRows;
}

