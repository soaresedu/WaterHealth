import * as indicadorRepository from '../repositories/indicadorRepository.js';
import { cacheGet, cacheSet } from '../config/cache.js';

export async function getMapa(query: Record<string, unknown>) {
  const rioIdRaw = query.rioId as unknown;
  const rioId = rioIdRaw ? Number(rioIdRaw) : null;
  const dataInicio = (query.dataInicio as string | undefined) || null;
  const dataFim = (query.dataFim as string | undefined) || null;

  const key = `mapa:${rioId || 'all'}:${dataInicio || ''}:${dataFim || ''}`;
  const hit = await cacheGet<unknown>(key);
  if (hit) return hit;

  const periodo = { dataInicio, dataFim };
  const pontos = await indicadorRepository.mapaPontosComUltimaColeta(rioId);
  const features: unknown[] = [];

  for (const p of pontos) {
    const resumo = await indicadorRepository.mediasPontoNoPeriodo(p.ponto_id, {
      dataInicio,
      dataFim,
    });
    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates:
          p.longitude != null && p.latitude != null
            ? [Number(p.longitude), Number(p.latitude)]
            : null,
      },
      properties: {
        pontoId: p.ponto_id,
        rioId: p.rio_id,
        rioNome: p.rio_nome,
        rioSlug: p.rio_slug,
        identificador: p.identificador,
        ultimaDataColeta: p.ultima_data_coleta,
        ultimaColetaId: p.ultima_coleta_id,
        medias: resumo.map((m) => ({
          chave: m.chave,
          nome: m.nome,
          unidade: m.unidade,
          media: m.media != null ? Number(m.media) : null,
          n: Number(m.n) || 0,
        })),
      },
    });
  }

  const out = { periodo, type: 'FeatureCollection', features };
  await cacheSet(key, out, 45_000);
  return out;
}

