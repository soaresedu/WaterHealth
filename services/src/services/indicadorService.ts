import * as indicadorRepository from '../repositories/indicadorRepository.js';
import { cacheGet, cacheSet } from '../config/cache.js';

function filtersFromQuery(q: Record<string, unknown>) {
  return {
    dataInicio: (q.dataInicio as string | undefined) || null,
    dataFim: (q.dataFim as string | undefined) || null,
    rioId: (q.rioId as string | undefined) || null,
    pontoId: (q.pontoId as string | undefined) || null,
  };
}

export async function getIndicadores(query: Record<string, unknown>) {
  const filters = filtersFromQuery(query);
  const key = `indicadores:${JSON.stringify(filters)}`;
  const hit = await cacheGet<unknown>(key);
  if (hit) return hit;

  const [agregados, serieMensal] = await Promise.all([
    indicadorRepository.agregadosPorParametro(filters),
    indicadorRepository.seriesMensalPorParametro(filters),
  ]);

  const byPeriodo = new Map<string, { periodo: string; valores: unknown[] }>();
  for (const row of serieMensal) {
    if (!byPeriodo.has(row.periodo)) {
      byPeriodo.set(row.periodo, { periodo: row.periodo, valores: [] });
    }
    byPeriodo.get(row.periodo)!.valores.push({
      parametro_id: row.parametro_id,
      chave: row.chave,
      nome: row.nome,
      unidade: row.unidade,
      n: row.n,
      media: row.media != null ? Number(row.media) : null,
    });
  }

  const out = {
    periodo: { dataInicio: filters.dataInicio, dataFim: filters.dataFim },
    filtros: { rioId: filters.rioId, pontoId: filters.pontoId },
    agregados: agregados.map((a) => ({
      parametro_id: a.parametro_id,
      nome: a.nome,
      chave: a.chave,
      unidade: a.unidade,
      n: a.n,
      min: a.min != null ? Number(a.min) : null,
      max: a.max != null ? Number(a.max) : null,
      media: a.media != null ? Number(a.media) : null,
    })),
    series: [...byPeriodo.values()].sort((a, b) => a.periodo.localeCompare(b.periodo)),
  };
  await cacheSet(key, out, 30_000);
  return out;
}

