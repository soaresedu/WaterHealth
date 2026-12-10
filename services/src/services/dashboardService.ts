import * as dashboardRepository from '../repositories/dashboardRepository.js';
import * as indicadorRepository from '../repositories/indicadorRepository.js';
import * as localRepository from '../repositories/localRepository.js';
import * as rioRepository from '../repositories/rioRepository.js';
import { buildCoordKey } from '../lib/coordKey.js';
import { cacheGet, cacheSet } from '../config/cache.js';
import {
  avaliarIndicadores,
  classificacaoFromNota,
  classificacaoLabel,
  notaGeral,
  type IndicadorValor,
} from '../lib/qualidadeScore.js';

function filtersFromQuery(q: Record<string, unknown>) {
  return {
    rioId: (q.rioId as string | undefined) || null,
  };
}

function buildRankingFromMedias(
  rows: dashboardRepository.MediaPorPontoRow[],
  coordByPonto: Map<number, string | null>
) {
  const byPonto = new Map<
    number,
    {
      pontoId: number;
      identificador: string;
      rioNome: string;
      indicadores: IndicadorValor[];
    }
  >();

  for (const row of rows) {
    if (!byPonto.has(row.ponto_id)) {
      byPonto.set(row.ponto_id, {
        pontoId: row.ponto_id,
        identificador: row.identificador,
        rioNome: row.rio_nome,
        indicadores: [],
      });
    }
    byPonto.get(row.ponto_id)!.indicadores.push({
      chave: row.chave,
      nome: row.nome,
      unidade: row.unidade,
      valor: Number(row.media),
    });
  }

  return [...byPonto.values()]
    .map((p) => {
      const nota = notaGeral(p.indicadores);
      const cls = classificacaoFromNota(nota);
      const avaliados = avaliarIndicadores(p.indicadores);
      return {
        pontoId: p.pontoId,
        identificador: p.identificador,
        rioNome: p.rioNome,
        coordKey: coordByPonto.get(p.pontoId) ?? null,
        classificacao: cls,
        classificacaoLabel: cls ? classificacaoLabel(cls) : null,
        notaGeral: nota,
        medias: avaliados.map((a) => ({
          chave: a.chave,
          nome: a.nome,
          unidade: a.unidade,
          valor: a.valor,
          status: a.status,
        })),
      };
    })
    .sort((a, b) => (b.notaGeral ?? -1) - (a.notaGeral ?? -1));
}

export async function getOverview(query: Record<string, unknown>) {
  const filters = filtersFromQuery(query);
  const key = `dashboard:v3:${JSON.stringify(filters)}`;
  const hit = await cacheGet<unknown>(key);
  if (hit) return hit;

  const indicadorFilters = { rioId: filters.rioId };

  const [totalPontos, pontosComColeta, agregados, alertas, mediasPonto, pontosGeo] =
    await Promise.all([
      dashboardRepository.countPontos(),
      dashboardRepository.countPontosComColeta(),
      indicadorRepository.agregadosPorParametro(indicadorFilters),
      dashboardRepository.findAlertas(indicadorFilters),
      dashboardRepository.mediasPorPonto(indicadorFilters),
      localRepository.findPontosComCoordenadas(),
    ]);

  const coordByPonto = new Map(
    pontosGeo.map((p) => [
      p.ponto_id,
      buildCoordKey(p.lat_round, p.lng_round),
    ])
  );

  const rankingPontos = buildRankingFromMedias(mediasPonto, coordByPonto);

  const out = {
    totalPontos,
    pontosComColeta,
    mediasGlobais: agregados.map((a) => ({
      chave: a.chave,
      nome: a.nome,
      unidade: a.unidade,
      media: a.media != null ? Number(a.media) : null,
      min: a.min != null ? Number(a.min) : null,
      max: a.max != null ? Number(a.max) : null,
      n: Number(a.n) || 0,
    })),
    alertas: alertas.map((a) => ({
      pontoId: a.ponto_id,
      identificador: a.identificador,
      rio: a.rio_nome,
      parametro: a.parametro,
      chave: a.chave,
      valor: Number(a.valor),
      limiar: a.limiar,
      severidade: a.severidade,
    })),
    alertasCriticos: alertas.length,
    rankingPontos,
    filtros: filters,
  };

  await cacheSet(key, out, 30_000);
  return out;
}

export async function listRios() {
  return rioRepository.findAllForSelect();
}
