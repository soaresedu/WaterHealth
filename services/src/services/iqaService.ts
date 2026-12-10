import * as indicadorRepository from '../repositories/indicadorRepository.js';
import { cacheGet, cacheSet } from '../config/cache.js';
import { avaliarColeta, type IndicadorValor } from '../lib/qualidadeScore.js';

export async function getIqa(query: Record<string, unknown>, versao = 1) {
  const filters = {
    dataInicio: (query.dataInicio as string | undefined) || null,
    dataFim: (query.dataFim as string | undefined) || null,
    rioId: (query.rioId as string | undefined) || null,
    pontoId: (query.pontoId as string | undefined) || null,
  };
  const key = `iqa:${versao}:${JSON.stringify(filters)}`;
  const hit = await cacheGet<unknown>(key);
  if (hit) return hit;

  const coletas = await indicadorRepository.findColetasInPeriod(filters);
  const coletaIds = coletas.map((c) => c.id);
  const rowsRes = coletaIds.length
    ? await indicadorRepository.resultadosByColetasIds(coletaIds)
    : [];

  const resByColeta = new Map<number, IndicadorValor[]>();
  for (const r of rowsRes) {
    const lista = resByColeta.get(r.coleta_id) ?? [];
    lista.push({
      chave: r.chave,
      nome: r.nome,
      unidade: r.unidade,
      valor: Number(r.valor),
    });
    resByColeta.set(r.coleta_id, lista);
  }

  const itens = coletas.map((c) => {
    const avaliacao = avaliarColeta(resByColeta.get(c.id) ?? []);
    return {
      coletaId: c.id,
      data: c.data_coleta,
      pontoId: c.ponto_coleta_id,
      identificador: c.identificador,
      rio: c.rio_nome,
      iqa: avaliacao.iqa,
      classificacao: avaliacao.categoria ?? 'indeterminada',
      classificacaoFaixa: avaliacao.categoriaLabel ?? '—',
      conamaClasse: avaliacao.conama.classe,
      conamaRotulo: avaliacao.conama.rotulo,
      parametrosAusentes: avaliacao.parametrosAusentes,
      detalhes: avaliacao.indicadores.map((i) => ({
        chave: i.chave,
        nome: i.nome,
        valor: i.valor,
        nota: i.notaParametro,
      })),
    };
  });

  const valid = itens.filter((i) => i.iqa != null);
  const mediaGeral =
    valid.length > 0
      ? valid.reduce((a, b) => a + (b.iqa as number), 0) / valid.length
      : null;

  const out = {
    versao,
    periodo: { dataInicio: filters.dataInicio, dataFim: filters.dataFim },
    filtros: { rioId: filters.rioId, pontoId: filters.pontoId },
    resumo: {
      nColetas: coletas.length,
      mediaGeral: mediaGeral != null ? Math.round(mediaGeral * 100) / 100 : null,
    },
    coletas: itens,
  };

  await cacheSet(key, out, 30_000);
  return out;
}

