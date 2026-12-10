import * as pontoColetaRepository from '../repositories/pontoColetaRepository.js';
import * as localRepository from '../repositories/localRepository.js';
import {
  avaliarIndicadores,
  classificacaoFromNota,
  classificacaoLabel,
  notaGeral,
  type IndicadorValor,
} from '../lib/qualidadeScore.js';
import { NotFoundError } from '../utils/errors.js';

const CHAVES = ['ph', 'turbidez', 'od', 'coliformes', 'temperatura', 'condutividade'];

function formatData(d: Date | string): string {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

export async function getHistorico(pontoId: number) {
  const ponto = await pontoColetaRepository.findById(pontoId);
  if (!ponto) throw new NotFoundError('Ponto de coleta não encontrado');

  const rows = await localRepository.findSerieHistoricaByPonto(pontoId, CHAVES);

  const byColeta = new Map<
    number,
    { coletaId: number; data: string; indicadores: IndicadorValor[] }
  >();

  for (const row of rows) {
    if (!byColeta.has(row.coleta_id)) {
      byColeta.set(row.coleta_id, {
        coletaId: row.coleta_id,
        data: formatData(row.data_coleta),
        indicadores: [],
      });
    }
    byColeta.get(row.coleta_id)!.indicadores.push({
      chave: row.chave,
      nome: row.nome,
      unidade: row.unidade,
      valor: Number(row.valor),
    });
  }

  const coletas = [...byColeta.values()]
    .sort((a, b) => b.data.localeCompare(a.data))
    .map((c) => {
      const nota = notaGeral(c.indicadores);
      const cls = classificacaoFromNota(nota);
      return {
        coletaId: c.coletaId,
        data: c.data,
        notaGeral: nota,
        classificacao: cls,
        classificacaoLabel: cls ? classificacaoLabel(cls) : null,
        indicadores: avaliarIndicadores(c.indicadores).map((a) => ({
          chave: a.chave,
          nome: a.nome,
          unidade: a.unidade,
          valor: a.valor,
          status: a.status,
        })),
      };
    });

  const series = CHAVES.map((chave) => {
    const pts = rows
      .filter((r) => r.chave === chave)
      .map((r) => ({
        data: formatData(r.data_coleta),
        valor: Number(r.valor),
        coletaId: r.coleta_id,
      }));
    const first = rows.find((r) => r.chave === chave);
    return {
      chave,
      nome: first?.nome ?? chave,
      unidade: first?.unidade ?? null,
      pontos: pts,
    };
  }).filter((s) => s.pontos.length > 0);

  return { pontoId, coletas, series };
}
