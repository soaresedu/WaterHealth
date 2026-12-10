import * as localRepository from '../repositories/localRepository.js';
import * as resultadoParametroRepository from '../repositories/resultadoParametroRepository.js';
import { buildCoordKey, parseCoordKey } from '../lib/coordKey.js';
import {
  avaliarIndicadores,
  classificacaoFromNota,
  classificacaoLabel,
  notaGeral,
  statusIndicador,
  type IndicadorValor,
} from '../lib/qualidadeScore.js';
import { NotFoundError } from '../utils/errors.js';
import { cacheGet, cacheSet } from '../config/cache.js';

const CHAVES_DESTAQUE = ['ph', 'turbidez', 'od', 'coliformes'];

function formatData(d: Date | string): string {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

async function indicadoresUltimaColetaLocal(pontoIds: number[]): Promise<IndicadorValor[]> {
  const coletas = await localRepository.findColetasByPontoIds(pontoIds);
  if (!coletas.length) return [];
  const maisRecente = coletas[0]!;
  const res = await resultadoParametroRepository.findByColetaId(maisRecente.coleta_id);
  return res.map((r) => ({
    chave: r.parametro_chave,
    nome: r.parametro_nome,
    unidade: r.unidade,
    valor: Number(r.valor),
  }));
}

function buildSerieHistorica(rows: localRepository.SerieHistoricaRow[]) {
  const byChave = new Map<string, { chave: string; nome: string; unidade: string | null; pontos: Array<{ data: string; valor: number; pontoId: number; coletaId: number }> }>();
  for (const row of rows) {
    if (!byChave.has(row.chave)) {
      byChave.set(row.chave, {
        chave: row.chave,
        nome: row.nome,
        unidade: row.unidade,
        pontos: [],
      });
    }
    byChave.get(row.chave)!.pontos.push({
      data: formatData(row.data_coleta),
      valor: Number(row.valor),
      pontoId: row.ponto_id,
      coletaId: row.coleta_id,
    });
  }
  return [...byChave.values()];
}

function resumoCurto(
  indicadores: IndicadorValor[],
  nColetas: number,
  ultimaData: string | null
): string {
  const parts: string[] = [];
  const ph = indicadores.find((i) => i.chave === 'ph');
  const turb = indicadores.find((i) => i.chave === 'turbidez');
  if (ph) parts.push(`pH ${ph.valor}`);
  if (turb) parts.push(`Turbidez ${turb.valor}${turb.unidade ? ` ${turb.unidade}` : ''}`);
  parts.push(`${nColetas} coleta${nColetas !== 1 ? 's' : ''}`);
  if (ultimaData) parts.push(`última em ${ultimaData.slice(0, 7)}`);
  return parts.join(' · ');
}

export type LocalGrupo = {
  coordKey: string;
  latitude: number;
  longitude: number;
  nPontos: number;
  nColetas: number;
  identificadores: string[];
  ultimaDataColeta: string | null;
  notaGeral: number | null;
  classificacao: string | null;
  classificacaoLabel: string | null;
  indicadoresDestaque: Array<{
    chave: string;
    nome: string;
    unidade: string | null;
    valor: number;
    status: 'Normal' | 'Alerta';
  }>;
  pontoIds: number[];
};

export async function listLocaisAgrupados(): Promise<LocalGrupo[]> {
  const pontos = await localRepository.findPontosComCoordenadas();
  const grupos = new Map<string, typeof pontos>();

  for (const p of pontos) {
    const key = buildCoordKey(p.lat_round, p.lng_round);
    if (!key) continue;
    if (!grupos.has(key)) grupos.set(key, []);
    grupos.get(key)!.push(p);
  }

  const out: LocalGrupo[] = [];

  for (const [coordKey, pts] of grupos) {
    const pontoIds = pts.map((p) => p.ponto_id);
    const coletas = await localRepository.findColetasByPontoIds(pontoIds);
    const indicadores = await indicadoresUltimaColetaLocal(pontoIds);
    const nota = notaGeral(indicadores);
    const cls = classificacaoFromNota(nota);
    const avaliados = avaliarIndicadores(indicadores);

    out.push({
      coordKey,
      latitude: Number(pts[0]!.lat_round),
      longitude: Number(pts[0]!.lng_round),
      nPontos: pts.length,
      nColetas: coletas.length,
      identificadores: pts.map((p) => p.identificador),
      ultimaDataColeta: coletas[0] ? formatData(coletas[0].data_coleta) : null,
      notaGeral: nota,
      classificacao: cls,
      classificacaoLabel: cls ? classificacaoLabel(cls) : null,
      indicadoresDestaque: avaliados
        .filter((a) => CHAVES_DESTAQUE.includes(a.chave))
        .map((a) => ({
          chave: a.chave,
          nome: a.nome,
          unidade: a.unidade,
          valor: a.valor,
          status: a.status,
        })),
      pontoIds,
    });
  }

  return out;
}

export async function getLocalByCoordKey(coordKey: string) {
  const cacheKey = `local:${coordKey}`;
  const hit = await cacheGet<unknown>(cacheKey);
  if (hit) return hit;

  const { lat, lng } = parseCoordKey(coordKey);
  const pontos = await localRepository.findPontosByCoord(lat, lng);
  if (!pontos.length) throw new NotFoundError('Local não encontrado');

  const pontoIds = pontos.map((p) => p.ponto_id);
  const coletas = await localRepository.findColetasByPontoIds(pontoIds);
  const indicadores = await indicadoresUltimaColetaLocal(pontoIds);
  const nota = notaGeral(indicadores);
  const cls = classificacaoFromNota(nota);

  const coletasEnriquecidas = await Promise.all(
    coletas.map(async (c) => {
      const res = await resultadoParametroRepository.findByColetaId(c.coleta_id);
      const inds: IndicadorValor[] = res.map((r) => ({
        chave: r.parametro_chave,
        nome: r.parametro_nome,
        unidade: r.unidade,
        valor: Number(r.valor),
      }));
      const n = notaGeral(inds);
      const ccls = classificacaoFromNota(n);
      return {
        id: c.coleta_id,
        data: formatData(c.data_coleta),
        pontoId: c.ponto_id,
        identificador: c.identificador,
        notaGeral: n,
        classificacao: ccls,
        classificacaoLabel: ccls ? classificacaoLabel(ccls) : null,
        nParametros: res.length,
        principais: inds
          .filter((i) => CHAVES_DESTAQUE.includes(i.chave))
          .map((i) => ({
            chave: i.chave,
            valor: i.valor,
            unidade: i.unidade,
            status: statusIndicador(i.chave, i.valor),
          })),
      };
    })
  );

  const serieRows = await localRepository.findSerieHistoricaByPontoIds(pontoIds, CHAVES_DESTAQUE);

  const result = {
    coordKey,
    latitude: lat,
    longitude: lng,
    nPontos: pontos.length,
    nColetas: coletas.length,
    notaGeral: nota,
    classificacao: cls,
    classificacaoLabel: cls ? classificacaoLabel(cls) : null,
    resumoCurto: resumoCurto(
      indicadores,
      coletas.length,
      coletas[0] ? formatData(coletas[0].data_coleta) : null
    ),
    indicadoresDestaque: avaliarIndicadores(indicadores)
      .filter((a) => CHAVES_DESTAQUE.includes(a.chave))
      .map((a) => ({
      chave: a.chave,
      nome: a.nome,
      unidade: a.unidade,
      valor: a.valor,
      status: a.status,
    })),
    pontos: pontos.map((p) => ({
      id: p.ponto_id,
      identificador: p.identificador,
      rioId: p.rio_id,
      rioNome: p.rio_nome,
    })),
    coletas: coletasEnriquecidas,
    serieHistorica: buildSerieHistorica(serieRows),
  };

  await cacheSet(cacheKey, result, 45_000);
  return result;
}

export async function findPontosNoMesmoLocal(pontoId: number) {
  const pontos = await localRepository.findPontosComCoordenadas();
  const alvo = pontos.find((p) => p.ponto_id === pontoId);
  if (!alvo) return { coordKey: null as string | null, pontosNoMesmoLocal: [] as Array<{ id: number; identificador: string }> };
  const key = buildCoordKey(alvo.lat_round, alvo.lng_round);
  const irmaos = pontos.filter(
    (p) => p.ponto_id !== pontoId && buildCoordKey(p.lat_round, p.lng_round) === key
  );
  return {
    coordKey: key,
    pontosNoMesmoLocal: irmaos.map((p) => ({ id: p.ponto_id, identificador: p.identificador })),
  };
}
