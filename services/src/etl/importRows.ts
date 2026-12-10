import { withTransaction } from '../config/database.js';
import { ensureRio, nomeToSlug } from '../repositories/rioRepository.js';
import * as pontoColetaRepository from '../repositories/pontoColetaRepository.js';
import * as coletaRepository from '../repositories/coletaRepository.js';
import * as parametroRepository from '../repositories/parametroRepository.js';
import * as resultadoParametroRepository from '../repositories/resultadoParametroRepository.js';
import type { ParsedImportRow } from './parseSpreadsheet.js';

const BATCH = 800;

export async function importParsedRows(rows: ParsedImportRow[]) {
  const stats = {
    linhasUteis: rows.length,
    inseridoResultados: 0,
  };

  if (!rows.length) {
    return { success: true as const, stats, rejections: [], message: 'Nenhuma linha válida' };
  }

  await withTransaction(async (conn) => {
    const paramIds = new Map<string, number>();
    for (const row of rows) {
      const slugRio = nomeToSlug(row.rio);
      const rioDbId = await ensureRio(row.rio, slugRio, conn);
      const pontoDbId = await pontoColetaRepository.upsertPonto(
        {
          rioId: rioDbId,
          identificador: row.ponto,
          latitude: row.lat,
          longitude: row.lng,
        },
        conn
      );

      const cRow = await coletaRepository.findColetaIdByPontoAndDate(
        pontoDbId,
        row.data,
        conn
      );
      let coletaId = cRow?.id ?? null;
      if (!coletaId) {
        coletaId = await coletaRepository.insertColeta(
          { pontoColetaId: pontoDbId, dataColeta: row.data, observacoes: null },
          conn
        );
      }

      const batch: Array<{ coletaId: number; parametroId: number; valor: number }> = [];
      for (const m of row.medidas) {
        if (!paramIds.has(m.chave)) {
          const id = await parametroRepository.upsertByChave(
            { nome: m.nome, chave: m.chave, unidade: null },
            conn
          );
          paramIds.set(m.chave, id);
        }
        const pid = paramIds.get(m.chave)!;
        batch.push({ coletaId, parametroId: pid, valor: m.valor });
      }

      for (let i = 0; i < batch.length; i += BATCH) {
        const chunk = batch.slice(i, i + BATCH);
        const n = await resultadoParametroRepository.insertBatch(conn, chunk);
        stats.inseridoResultados += n;
      }
    }
  });

  return { success: true as const, stats, rejections: [] };
}
