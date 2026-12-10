import * as dashboardRepository from '../repositories/dashboardRepository.js';
import {
  avaliarIndicadores,
  classificacaoFromNota,
  classificacaoLabel,
  notaGeral,
} from '../lib/qualidadeScore.js';

export async function getComparativo(query: Record<string, unknown>) {
  const pontoIdsRaw = String(query.pontoIds || '')
    .split(',')
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => Number.isFinite(n));

  if (!pontoIdsRaw.length) {
    return { pontoIds: [], pontos: [], parametros: [] };
  }

  if (pontoIdsRaw.length > 6) {
    pontoIdsRaw.length = 6;
  }
  const rows = await dashboardRepository.mediasPorPonto({});
  const byPonto = new Map<
    number,
    {
      pontoId: number;
      identificador: string;
      rioNome: string;
      parametros: Array<{ chave: string; nome: string; unidade: string | null; valor: number }>;
    }
  >();

  for (const row of rows) {
    if (pontoIdsRaw.length && !pontoIdsRaw.includes(row.ponto_id)) continue;
    if (!byPonto.has(row.ponto_id)) {
      byPonto.set(row.ponto_id, {
        pontoId: row.ponto_id,
        identificador: row.identificador,
        rioNome: row.rio_nome,
        parametros: [],
      });
    }
    byPonto.get(row.ponto_id)!.parametros.push({
      chave: row.chave,
      nome: row.nome,
      unidade: row.unidade,
      valor: Number(row.media),
    });
  }

  const pontos = [...byPonto.values()].map((p) => {
    const indicadores = p.parametros.map((x) => ({
      chave: x.chave,
      nome: x.nome,
      unidade: x.unidade,
      valor: x.valor,
    }));
    const nota = notaGeral(indicadores);
    const cls = classificacaoFromNota(nota);
    return {
      pontoId: p.pontoId,
      identificador: p.identificador,
      rioNome: p.rioNome,
      notaGeral: nota,
      classificacao: cls,
      classificacaoLabel: cls ? classificacaoLabel(cls) : null,
      parametros: avaliarIndicadores(indicadores),
    };
  });

  const chaves = new Set<string>();
  for (const p of pontos) {
    for (const par of p.parametros) chaves.add(par.chave);
  }

  return {
    pontoIds: pontoIdsRaw,
    pontos,
    parametros: [...chaves],
  };
}

export async function listOpcoes(query: Record<string, unknown>) {
  const rioId = query.rioId ? Number(query.rioId) : null;
  const rows = await dashboardRepository.listPontosComColetaParaComparativo(
    Number.isFinite(rioId) && rioId ? rioId : null
  );
  return rows.map((r) => ({
    id: r.ponto_id,
    identificador: r.identificador,
    rioId: r.rio_id,
    rioNome: r.rio_nome,
    label: `${r.identificador} — ${r.rio_nome}`,
  }));
}
