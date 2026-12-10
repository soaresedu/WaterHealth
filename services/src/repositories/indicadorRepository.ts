import { query } from '../config/database.js';

export interface IndicadorAgregadoRow {
  parametro_id: number;
  nome: string;
  chave: string;
  unidade: string | null;
  n: number;
  min: number | string | null;
  max: number | string | null;
  media: number | string | null;
}

export interface IndicadorSerieMensalRow {
  periodo: string;
  parametro_id: number;
  nome: string;
  chave: string;
  unidade: string | null;
  n: number;
  media: number | string | null;
}

export interface MapaPontoRow {
  ponto_id: number;
  rio_id: number;
  rio_nome: string;
  rio_slug: string;
  identificador: string;
  latitude: number | null;
  longitude: number | null;
  ultima_data_coleta: Date | string | null;
  ultima_coleta_id: number | null;
}

export interface MediaPontoRow {
  chave: string;
  nome: string;
  unidade: string | null;
  media: number | string | null;
  n: number | string;
}

export interface ColetaPeriodoRow {
  id: number;
  ponto_coleta_id: number;
  data_coleta: Date | string;
  rio_id: number;
  rio_nome: string;
  identificador: string;
}

export interface ResultadoColetaRow {
  coleta_id: number;
  parametro_id: number;
  chave: string;
  valor: number | string;
  nome: string;
  unidade: string | null;
}

const BASE_WHERE = (filters: Record<string, unknown>) => {
  const dataInicio = filters.dataInicio as unknown;
  const dataFim = filters.dataFim as unknown;
  const rioId = filters.rioId as unknown;
  const pontoId = filters.pontoId as unknown;

  const clauses: string[] = ['1=1'];
  const params: unknown[] = [];
  if (dataInicio) {
    clauses.push('c.data_coleta >= ?');
    params.push(dataInicio);
  }
  if (dataFim) {
    clauses.push('c.data_coleta <= ?');
    params.push(dataFim);
  }
  if (rioId) {
    clauses.push('pc.rio_id = ?');
    params.push(rioId);
  }
  if (pontoId) {
    clauses.push('c.ponto_coleta_id = ?');
    params.push(pontoId);
  }
  return { w: clauses.join(' AND '), params };
};

export async function agregadosPorParametro(
  filters: Record<string, unknown>
): Promise<IndicadorAgregadoRow[]> {
  const { w, params } = BASE_WHERE(filters);
  return query<IndicadorAgregadoRow>(
    `SELECT p.id AS parametro_id, p.nome, p.chave, p.unidade,
            COUNT(rp.valor) AS n,
            MIN(rp.valor) AS min,
            MAX(rp.valor) AS max,
            AVG(rp.valor) AS media
     FROM resultados_parametros rp
     INNER JOIN parametros p ON p.id = rp.parametro_id
     INNER JOIN coletas c ON c.id = rp.coleta_id
     INNER JOIN pontos_coleta pc ON pc.id = c.ponto_coleta_id
     WHERE ${w}
     GROUP BY p.id, p.nome, p.chave, p.unidade
     ORDER BY p.nome`,
    params
  );
}

export async function seriesMensalPorParametro(
  filters: Record<string, unknown>
): Promise<IndicadorSerieMensalRow[]> {
  const { w, params } = BASE_WHERE(filters);
  return query<IndicadorSerieMensalRow>(
    `SELECT DATE_FORMAT(c.data_coleta, '%Y-%m') AS periodo,
            p.id AS parametro_id, p.nome, p.chave, p.unidade,
            COUNT(rp.valor) AS n,
            AVG(rp.valor) AS media
     FROM resultados_parametros rp
     INNER JOIN parametros p ON p.id = rp.parametro_id
     INNER JOIN coletas c ON c.id = rp.coleta_id
     INNER JOIN pontos_coleta pc ON pc.id = c.ponto_coleta_id
     WHERE ${w}
     GROUP BY periodo, p.id, p.nome, p.chave, p.unidade
     ORDER BY periodo ASC, p.nome ASC`,
    params
  );
}

export async function mapaPontosComUltimaColeta(rioId: number | null): Promise<MapaPontoRow[]> {
  const clauses: string[] = ['pc.latitude IS NOT NULL', 'pc.longitude IS NOT NULL'];
  const params: unknown[] = [];
  if (rioId) {
    clauses.push('pc.rio_id = ?');
    params.push(rioId);
  }
  const w = clauses.join(' AND ');
  return query<MapaPontoRow>(
    `SELECT
       pc.id AS ponto_id,
       pc.rio_id,
       r.nome AS rio_nome,
       r.slug AS rio_slug,
       pc.identificador,
       pc.latitude,
       pc.longitude,
       (SELECT MAX(c.data_coleta) FROM coletas c WHERE c.ponto_coleta_id = pc.id) AS ultima_data_coleta,
       (SELECT c.id FROM coletas c
        WHERE c.ponto_coleta_id = pc.id
        ORDER BY c.data_coleta DESC, c.id DESC LIMIT 1) AS ultima_coleta_id
     FROM pontos_coleta pc
     INNER JOIN rios r ON r.id = pc.rio_id
     WHERE ${w}`,
    params
  );
}

export async function mediasPontoNoPeriodo(
  pontoId: number,
  input: { dataInicio: string | null; dataFim: string | null }
): Promise<MediaPontoRow[]> {
  const clauses: string[] = ['c.ponto_coleta_id = ?'];
  const params: unknown[] = [pontoId];
  if (input.dataInicio) {
    clauses.push('c.data_coleta >= ?');
    params.push(input.dataInicio);
  }
  if (input.dataFim) {
    clauses.push('c.data_coleta <= ?');
    params.push(input.dataFim);
  }
  const w = clauses.join(' AND ');
  return query<MediaPontoRow>(
    `SELECT p.chave, p.nome, p.unidade, AVG(rp.valor) AS media, COUNT(*) AS n
     FROM resultados_parametros rp
     INNER JOIN coletas c ON c.id = rp.coleta_id
     INNER JOIN parametros p ON p.id = rp.parametro_id
     WHERE ${w}
     GROUP BY p.id, p.chave, p.nome, p.unidade`,
    params
  );
}

export async function findColetasInPeriod(
  filters: Record<string, unknown>
): Promise<ColetaPeriodoRow[]> {
  const { w, params } = BASE_WHERE(filters);
  return query<ColetaPeriodoRow>(
    `SELECT c.id, c.ponto_coleta_id, c.data_coleta, pc.rio_id, r.nome AS rio_nome, pc.identificador
     FROM coletas c
     INNER JOIN pontos_coleta pc ON pc.id = c.ponto_coleta_id
     INNER JOIN rios r ON r.id = pc.rio_id
     WHERE ${w}
     ORDER BY c.data_coleta ASC, c.id ASC`,
    params
  );
}

export async function resultadosByColetasIds(ids: number[]): Promise<ResultadoColetaRow[]> {
  if (!ids.length) return [];
  const placeholders = ids.map(() => '?').join(',');
  return query<ResultadoColetaRow>(
    `SELECT rp.coleta_id, rp.parametro_id, p.chave, rp.valor, p.nome, p.unidade
     FROM resultados_parametros rp
     INNER JOIN parametros p ON p.id = rp.parametro_id
     WHERE rp.coleta_id IN (${placeholders})`,
    ids
  );
}

