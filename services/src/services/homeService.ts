import * as dashboardRepository from '../repositories/dashboardRepository.js';
import * as localRepository from '../repositories/localRepository.js';
import * as localService from './localService.js';
import * as dashboardService from './dashboardService.js';
import { cacheGet, cacheSet } from '../config/cache.js';
import { classificacaoFromNota, classificacaoLabel } from '../lib/qualidadeScore.js';

export async function getHome() {
  const key = 'home:v1';
  const hit = await cacheGet<unknown>(key);
  if (hit) return hit;

  const [locais, totalColetas, overview] = await Promise.all([
    localService.listLocaisAgrupados(),
    localRepository.countColetasGlobais(),
    dashboardService.getOverview({}),
  ]);

  const ov = overview as {
    alertasCriticos: number;
    alertas: Array<{ identificador: string; chave: string; parametro: string }>;
    rankingPontos: Array<{ notaGeral: number | null }>;
  };

  const notas = ov.rankingPontos
    .map((r) => r.notaGeral)
    .filter((n): n is number => n != null && n > 0);
  const mediaRede = notas.length
    ? Math.round((notas.reduce((a, b) => a + b, 0) / notas.length) * 10) / 10
    : null;
  const clsRede = classificacaoFromNota(mediaRede);

  const features = locais.map((l) => ({
    type: 'Feature' as const,
    geometry: {
      type: 'Point' as const,
      coordinates: [l.longitude, l.latitude] as [number, number],
    },
    properties: {
      coordKey: l.coordKey,
      nPontos: l.nPontos,
      nColetas: l.nColetas,
      identificadores: l.identificadores,
      ultimaDataColeta: l.ultimaDataColeta,
      notaGeral: l.notaGeral,
      classificacao: l.classificacao,
      classificacaoLabel: l.classificacaoLabel,
      indicadoresDestaque: l.indicadoresDestaque,
      pontoIds: l.pontoIds,
    },
  }));

  const [totalPontos, pontosComColeta] = await Promise.all([
    dashboardRepository.countPontos(),
    dashboardRepository.countPontosComColeta(),
  ]);

  const out = {
    kpis: {
      totalLocais: locais.length,
      totalPontos,
      pontosComColeta,
      totalColetas,
      alertasCriticos: ov.alertasCriticos,
      classificacaoRede: clsRede,
      classificacaoRedeLabel: clsRede ? classificacaoLabel(clsRede) : null,
      notaMediaRede: mediaRede,
    },
    alertas: ov.alertas.slice(0, 8),
    mapa: { type: 'FeatureCollection' as const, features },
  };

  await cacheSet(key, out, 30_000);
  return out;
}
