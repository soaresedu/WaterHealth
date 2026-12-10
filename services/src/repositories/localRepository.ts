import { query } from '../config/database.js';

export interface PontoNoLocalRow {
  ponto_id: number;
  rio_id: number;
  rio_nome: string;
  identificador: string;
  latitude: number;
  longitude: number;
  lat_round: number;
  lng_round: number;
}

export interface ColetaLocalRow {
  coleta_id: number;
  ponto_id: number;
  identificador: string;
  data_coleta: Date | string;
}

export interface SerieHistoricaRow {
  coleta_id: number;
  ponto_id: number;
  data_coleta: Date | string;
  chave: string;
  nome: string;
  unidade: string | null;
  valor: number | string;
}

export async function findPontosComCoordenadas(): Promise<PontoNoLocalRow[]> {
  return query<PontoNoLocalRow>(
    `SELECT
       pc.id AS ponto_id,
       pc.rio_id,
       r.nome AS rio_nome,
       pc.identificador,
       pc.latitude,
       pc.longitude,
       ROUND(pc.latitude, 6) AS lat_round,
       ROUND(pc.longitude, 6) AS lng_round
     FROM pontos_coleta pc
     INNER JOIN rios r ON r.id = pc.rio_id
     WHERE pc.latitude IS NOT NULL AND pc.longitude IS NOT NULL`
  );
}

export async function findPontosByCoord(lat: number, lng: number): Promise<PontoNoLocalRow[]> {
  return query<PontoNoLocalRow>(
    `SELECT
       pc.id AS ponto_id,
       pc.rio_id,
       r.nome AS rio_nome,
       pc.identificador,
       pc.latitude,
       pc.longitude,
       ROUND(pc.latitude, 6) AS lat_round,
       ROUND(pc.longitude, 6) AS lng_round
     FROM pontos_coleta pc
     INNER JOIN rios r ON r.id = pc.rio_id
     WHERE ROUND(pc.latitude, 6) = ? AND ROUND(pc.longitude, 6) = ?`,
    [lat, lng]
  );
}

export async function findColetasByPontoIds(pontoIds: number[]): Promise<ColetaLocalRow[]> {
  if (!pontoIds.length) return [];
  const placeholders = pontoIds.map(() => '?').join(',');
  return query<ColetaLocalRow>(
    `SELECT c.id AS coleta_id, c.ponto_coleta_id AS ponto_id, pc.identificador, c.data_coleta
     FROM coletas c
     INNER JOIN pontos_coleta pc ON pc.id = c.ponto_coleta_id
     WHERE c.ponto_coleta_id IN (${placeholders})
     ORDER BY c.data_coleta DESC, c.id DESC`,
    pontoIds
  );
}

export async function findSerieHistoricaByPontoIds(
  pontoIds: number[],
  chaves: string[]
): Promise<SerieHistoricaRow[]> {
  if (!pontoIds.length || !chaves.length) return [];
  const pPlace = pontoIds.map(() => '?').join(',');
  const kPlace = chaves.map(() => '?').join(',');
  return query<SerieHistoricaRow>(
    `SELECT c.id AS coleta_id, c.ponto_coleta_id AS ponto_id, c.data_coleta,
            p.chave, p.nome, p.unidade, rp.valor
     FROM coletas c
     INNER JOIN resultados_parametros rp ON rp.coleta_id = c.id
     INNER JOIN parametros p ON p.id = rp.parametro_id
     WHERE c.ponto_coleta_id IN (${pPlace}) AND p.chave IN (${kPlace})
     ORDER BY c.data_coleta ASC, c.id ASC`,
    [...pontoIds, ...chaves]
  );
}

export async function findSerieHistoricaByPonto(
  pontoId: number,
  chaves: string[]
): Promise<SerieHistoricaRow[]> {
  return findSerieHistoricaByPontoIds([pontoId], chaves);
}

export async function countColetasGlobais(): Promise<number> {
  const rows = await query<{ total: number }>('SELECT COUNT(*) AS total FROM coletas');
  return Number(rows[0]?.total) || 0;
}
