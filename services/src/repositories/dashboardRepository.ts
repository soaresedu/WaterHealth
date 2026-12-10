import { query } from '../config/database.js';

export async function countPontos(): Promise<number> {
  const rows = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM pontos_coleta`);
  return Number(rows[0]?.n ?? 0);
}

export async function countPontosComColeta(): Promise<number> {
  const rows = await query<{ n: number }>(
    `SELECT COUNT(DISTINCT pc.id) AS n
     FROM pontos_coleta pc
     INNER JOIN coletas c ON c.ponto_coleta_id = pc.id`
  );
  return Number(rows[0]?.n ?? 0);
}

export type MediaPorPontoRow = {
  ponto_id: number;
  identificador: string;
  rio_id: number;
  rio_nome: string;
  chave: string;
  nome: string;
  unidade: string | null;
  media: number | string;
  n: number | string;
};

export async function mediasPorPonto(
  filters: Record<string, unknown> = {}
): Promise<MediaPorPontoRow[]> {
  const clauses = ['1=1'];
  const params: unknown[] = [];
  if (filters.rioId) {
    clauses.push('pc.rio_id = ?');
    params.push(filters.rioId);
  }
  const w = clauses.join(' AND ');
  return query<MediaPorPontoRow>(
    `SELECT pc.id AS ponto_id, pc.identificador, pc.rio_id, r.nome AS rio_nome,
            p.chave, p.nome, p.unidade,
            AVG(rp.valor) AS media,
            COUNT(rp.valor) AS n
     FROM pontos_coleta pc
     INNER JOIN rios r ON r.id = pc.rio_id
     INNER JOIN coletas c ON c.ponto_coleta_id = pc.id
     INNER JOIN resultados_parametros rp ON rp.coleta_id = c.id
     INNER JOIN parametros p ON p.id = rp.parametro_id
     WHERE ${w}
     GROUP BY pc.id, pc.identificador, pc.rio_id, r.nome, p.id, p.chave, p.nome, p.unidade
     ORDER BY pc.identificador, p.nome`,
    params
  );
}

export async function findAlertas(
  filters: Record<string, unknown>
): Promise<
  Array<{
    ponto_id: number;
    identificador: string;
    rio_nome: string;
    parametro: string;
    chave: string;
    valor: number;
    limiar: string;
    severidade: string;
  }>
> {
  const clauses = ['1=1'];
  const params: unknown[] = [];
  if (filters.rioId) {
    clauses.push('pc.rio_id = ?');
    params.push(filters.rioId);
  }
  const w = clauses.join(' AND ');
  return query(
    `SELECT pc.id AS ponto_id, pc.identificador, r.nome AS rio_nome,
            p.nome AS parametro, p.chave,
            rp.valor,
            CASE
              WHEN p.chave = 'turbidez' AND rp.valor > 60 THEN '> 60 NTU'
              WHEN p.chave = 'ph' AND (rp.valor < 6.5 OR rp.valor > 8.5) THEN '6.5–8.5'
              ELSE 'limiar'
            END AS limiar,
            'critico' AS severidade
     FROM resultados_parametros rp
     INNER JOIN parametros p ON p.id = rp.parametro_id
     INNER JOIN coletas c ON c.id = rp.coleta_id
     INNER JOIN pontos_coleta pc ON pc.id = c.ponto_coleta_id
     INNER JOIN rios r ON r.id = pc.rio_id
     INNER JOIN (
       SELECT c2.ponto_coleta_id, MAX(c2.data_coleta) AS md
       FROM coletas c2 GROUP BY c2.ponto_coleta_id
     ) ult ON ult.ponto_coleta_id = pc.id AND c.data_coleta = ult.md
     WHERE ${w}
       AND (
         (p.chave = 'turbidez' AND rp.valor > 60)
         OR (p.chave = 'ph' AND (rp.valor < 6.5 OR rp.valor > 8.5))
       )
     ORDER BY rp.valor DESC
     LIMIT 50`,
    params
  );
}

export type PontoComparativoOpcaoRow = {
  ponto_id: number;
  identificador: string;
  rio_id: number;
  rio_nome: string;
};

export async function listPontosComColetaParaComparativo(
  rioId: number | null
): Promise<PontoComparativoOpcaoRow[]> {
  const clauses = ['1=1'];
  const params: unknown[] = [];
  if (rioId) {
    clauses.push('pc.rio_id = ?');
    params.push(rioId);
  }
  const w = clauses.join(' AND ');
  return query<PontoComparativoOpcaoRow>(
    `SELECT DISTINCT pc.id AS ponto_id, pc.identificador, pc.rio_id, r.nome AS rio_nome
     FROM pontos_coleta pc
     INNER JOIN rios r ON r.id = pc.rio_id
     INNER JOIN coletas c ON c.ponto_coleta_id = pc.id
     WHERE ${w}
     ORDER BY r.nome ASC, pc.identificador ASC`,
    params
  );
}
