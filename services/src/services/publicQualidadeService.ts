import * as indicadorRepository from '../repositories/indicadorRepository.js';
import { avaliarColeta, type IndicadorValor } from '../lib/qualidadeScore.js';

function dataIso(d: Date | string): string {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

export async function listarQualidadeCalculada() {
  const [coletas, pontos] = await Promise.all([
    indicadorRepository.findColetasInPeriod({}),
    indicadorRepository.mapaPontosComUltimaColeta(null),
  ]);
  const resultados = await indicadorRepository.resultadosByColetasIds(coletas.map((c) => c.id));
  const porColeta = new Map<number, IndicadorValor[]>();
  for (const r of resultados) {
    const lista = porColeta.get(r.coleta_id) ?? [];
    lista.push({
      chave: r.chave,
      nome: r.nome,
      unidade: r.unidade,
      valor: Number(r.valor),
    });
    porColeta.set(r.coleta_id, lista);
  }
  const geo = new Map(pontos.map((p) => [p.ponto_id, p]));

  const itens = coletas.map((c) => {
    const avaliacao = avaliarColeta(porColeta.get(c.id) ?? []);
    const ponto = geo.get(c.ponto_coleta_id);
    return {
      coletaId: c.id,
      data: dataIso(c.data_coleta),
      pontoId: c.ponto_coleta_id,
      identificador: c.identificador,
      rio: c.rio_nome,
      latitude: ponto?.latitude != null ? Number(ponto.latitude) : null,
      longitude: ponto?.longitude != null ? Number(ponto.longitude) : null,
      iqa: avaliacao.iqa,
      categoria: avaliacao.categoria,
      categoriaLabel: avaliacao.categoriaLabel,
      parametrosAusentes: avaliacao.parametrosAusentes,
      conamaClasse: avaliacao.conama.classe,
      conamaRotulo: avaliacao.conama.rotulo,
      conamaObservacao: avaliacao.conama.observacao,
      parametros: avaliacao.indicadores.map((i) => ({
        chave: i.chave,
        nome: i.nome,
        unidade: i.unidade,
        valor: i.valor,
        nota: i.notaParametro,
        status: i.status,
      })),
    };
  });

  const porPonto = new Map<number, (typeof itens)[number]>();
  for (const item of itens) {
    const atual = porPonto.get(item.pontoId);
    if (!atual || item.data > atual.data) porPonto.set(item.pontoId, item);
  }

  const distribuicao = { otima: 0, boa: 0, regular: 0, ruim: 0, pessima: 0, semIndice: 0 };
  for (const item of itens) {
    if (!item.categoria) distribuicao.semIndice += 1;
    else distribuicao[item.categoria] += 1;
  }

  return {
    criterio: {
      indice: 'IQA CETESB',
      temperatura: 'omitida; peso redistribuído entre os oito parâmetros medidos',
      conama: 'Resolução CONAMA nº 357/2005, águas doces, só parâmetros medidos',
    },
    resumo: {
      nColetas: itens.length,
      nPontos: porPonto.size,
      nComIndice: itens.filter((i) => i.iqa != null).length,
      distribuicao,
    },
    pontos: [...porPonto.values()],
    coletas: itens,
  };
}
