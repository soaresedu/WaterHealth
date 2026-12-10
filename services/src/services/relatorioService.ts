import xlsx from 'xlsx';
import * as coletaRepository from '../repositories/coletaRepository.js';
import * as resultadoParametroRepository from '../repositories/resultadoParametroRepository.js';
import * as dashboardRepository from '../repositories/dashboardRepository.js';
import * as dashboardService from './dashboardService.js';

export async function getPreview(query: Record<string, unknown>) {
  const filters = {
    dataInicio: query.dataInicio,
    dataFim: query.dataFim,
    rioId: query.rioId,
  };
  const [coletas, alertas, overview] = await Promise.all([
    coletaRepository.findAll(filters, { limit: 100, offset: 0 }),
    dashboardRepository.findAlertas(filters),
    dashboardService.getOverview({ rioId: filters.rioId }),
  ]);

  return {
    tipo: query.tipo || 'regulatorio',
    periodo: { dataInicio: filters.dataInicio, dataFim: filters.dataFim },
    rioId: filters.rioId,
    coletas: coletas.length,
    alertas: alertas.slice(0, 20),
    rankingPontos: (overview as { rankingPontos: unknown }).rankingPontos,
    mediasGlobais: (overview as { mediasGlobais: unknown }).mediasGlobais,
    geradoEm: new Date().toISOString(),
  };
}

export async function exportData(body: {
  formato: 'csv' | 'xlsx';
  dataInicio?: string;
  dataFim?: string;
  rioId?: number;
}) {
  const filters = {
    dataInicio: body.dataInicio,
    dataFim: body.dataFim,
    rioId: body.rioId,
  };
  const coletas = await coletaRepository.findAll(filters, { limit: 5000, offset: 0 });
  const rows: Record<string, unknown>[] = [];

  for (const c of coletas) {
    const res = await resultadoParametroRepository.findByColetaId(c.id);
    const base = {
      rio: c.rio_nome,
      ponto: c.ponto_identificador,
      data: c.data_coleta,
    };
    if (!res.length) {
      rows.push(base);
      continue;
    }
    for (const r of res) {
      rows.push({
        ...base,
        parametro: r.parametro_nome,
        chave: r.parametro_chave,
        valor: r.valor,
        unidade: r.unidade,
      });
    }
  }

  const ws = xlsx.utils.json_to_sheet(rows);
  const wb = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(wb, ws, 'Relatorio');

  if (body.formato === 'csv') {
    const csv = xlsx.utils.sheet_to_csv(ws);
    return { mime: 'text/csv', buffer: Buffer.from(csv, 'utf-8'), filename: 'relatorio.csv' };
  }
  const buf = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
  return {
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: buf,
    filename: 'relatorio.xlsx',
  };
}
