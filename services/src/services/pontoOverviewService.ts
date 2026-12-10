import * as pontoColetaRepository from '../repositories/pontoColetaRepository.js';
import * as coletaRepository from '../repositories/coletaRepository.js';
import * as resultadoParametroRepository from '../repositories/resultadoParametroRepository.js';
import * as dashboardRepository from '../repositories/dashboardRepository.js';
import * as indicadorRepository from '../repositories/indicadorRepository.js';
import { NotFoundError } from '../utils/errors.js';
import { avaliarColeta } from '../lib/qualidadeScore.js';
import { gerarResumoQualidade } from '../lib/resumoQualidade.js';
import * as localService from './localService.js';
import type { IndicadorValor } from '../lib/qualidadeScore.js';

function formatData(d: Date | string): string {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

async function mediasHistoricasPonto(pontoId: number): Promise<IndicadorValor[]> {
  const rows = await dashboardRepository.mediasPorPonto({});
  const filtered = rows.filter((r) => r.ponto_id === pontoId);
  return filtered.map((r) => ({
    chave: r.chave,
    nome: r.nome,
    unidade: r.unidade,
    valor: Number(r.media),
  }));
}

export async function getOverview(pontoId: number) {
  const ponto = await pontoColetaRepository.findById(pontoId);
  if (!ponto) throw new NotFoundError('Ponto de coleta não encontrado');

  const coletas = await coletaRepository.findByPontoId(pontoId, {
    limit: 500,
    offset: 0,
    dataInicio: null,
    dataFim: null,
  });

  const ultimaColeta = coletas[0] ?? null;
  let indicadoresUltima: IndicadorValor[] = [];

  if (ultimaColeta) {
    const res = await resultadoParametroRepository.findByColetaId(ultimaColeta.id);
    indicadoresUltima = res.map((r) => ({
      chave: r.parametro_chave,
      nome: r.parametro_nome,
      unidade: r.unidade,
      valor: Number(r.valor),
    }));
  }

  const mediasPonto = await mediasHistoricasPonto(pontoId);
  const avaliacaoUltima = avaliarColeta(indicadoresUltima);
  const nota = avaliacaoUltima.iqa;
  const cls = avaliacaoUltima.categoria;

  const agregadosRede = await indicadorRepository.agregadosPorParametro({});
  const mapaRede = new Map(
    agregadosRede.map((a) => [a.chave, a.media != null ? Number(a.media) : null])
  );

  const baseComparacao = indicadoresUltima.length ? indicadoresUltima : mediasPonto;
  const comparacaoRede = baseComparacao.map((ind) => {
    const mediaRede = mapaRede.get(ind.chave) ?? null;
    const valorPonto = ind.valor;
    let desvioPercentual: number | null = null;
    let tendencia: 'acima' | 'abaixo' | 'neutro' = 'neutro';
    if (mediaRede != null && mediaRede !== 0) {
      desvioPercentual = Math.round(((valorPonto - mediaRede) / mediaRede) * 1000) / 10;
      if (desvioPercentual > 10) tendencia = 'acima';
      else if (desvioPercentual < -10) tendencia = 'abaixo';
    }
    return {
      chave: ind.chave,
      nome: ind.nome,
      unidade: ind.unidade,
      valorPonto,
      mediaRede,
      desvioPercentual,
      tendencia,
    };
  });

  const localInfo = await localService.findPontosNoMesmoLocal(pontoId);

  const coletasResumo = await Promise.all(
    coletas.map(async (c) => {
      const res = await resultadoParametroRepository.findByColetaId(c.id);
      const inds: IndicadorValor[] = res.map((r) => ({
        chave: r.parametro_chave,
        nome: r.parametro_nome,
        unidade: r.unidade,
        valor: Number(r.valor),
      }));
      const avaliada = avaliarColeta(inds);
      return {
        id: c.id,
        data: formatData(c.data_coleta),
        nParametros: res.length,
        notaGeral: avaliada.iqa,
        classificacao: avaliada.categoria,
        classificacaoLabel: avaliada.categoriaLabel,
        conamaClasse: avaliada.conama.classe,
        conamaRotulo: avaliada.conama.rotulo,
      };
    })
  );

  const resumoQualidade = gerarResumoQualidade(
    ponto.identificador,
    indicadoresUltima.length ? indicadoresUltima : mediasPonto
  );

  const geoJson = {
    type: 'Feature' as const,
    geometry: {
      type: 'Point' as const,
      coordinates:
        ponto.longitude != null && ponto.latitude != null
          ? [Number(ponto.longitude), Number(ponto.latitude)]
          : null,
    },
    properties: { pontoId, identificador: ponto.identificador },
  };

  return {
    ponto: {
      id: ponto.id,
      identificador: ponto.identificador,
      rioId: ponto.rio_id,
      rioNome: ponto.rio_nome,
      zona: (ponto as { zona?: string }).zona ?? null,
      latitude: ponto.latitude,
      longitude: ponto.longitude,
      status: 'ATIVO',
      classificacao: cls,
      classificacaoLabel: avaliacaoUltima.categoriaLabel,
      notaGeral: nota,
      conamaClasse: avaliacaoUltima.conama.classe,
      conamaRotulo: avaliacaoUltima.conama.rotulo,
      parametrosAusentes: avaliacaoUltima.parametrosAusentes,
    },
    ultimaColeta: ultimaColeta
      ? { id: ultimaColeta.id, data: ultimaColeta.data_coleta }
      : null,
    indicadores: avaliacaoUltima.indicadores.map((a) => ({
      chave: a.chave,
      nome: a.nome,
      unidade: a.unidade,
      valor: a.valor,
      status: a.status,
      fonte: 'ultima_coleta' as const,
    })),
    mediasPonto: mediasPonto.map((m) => ({
      chave: m.chave,
      nome: m.nome,
      unidade: m.unidade,
      valor: m.valor,
      fonte: 'media_historica' as const,
    })),
    resumoQualidade,
    comparacaoRede,
    coletas: coletasResumo,
    local: localInfo,
    geoJson,
  };
}
