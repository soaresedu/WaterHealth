import { query } from '../config/database.js';

export interface IqaPesoRow {
  parametro_id: number;
  peso: number | string;
  ordem: number;
  chave: string;
  nome: string;
}

export interface IqaFaixaRow {
  parametro_id: number;
  min_val: number | string | null;
  max_val: number | string | null;
  nota: number;
  classificacao: string | null;
  ordem: number;
  chave: string;
}

export async function getPesos(versao = 1): Promise<IqaPesoRow[]> {
  return query<IqaPesoRow>(
    `SELECT ip.parametro_id, ip.peso, ip.ordem, p.chave, p.nome
     FROM iqa_pesos ip
     INNER JOIN parametros p ON p.id = ip.parametro_id
     WHERE ip.versao = ?
     ORDER BY ip.ordem`,
    [versao]
  );
}

export async function getFaixas(versao = 1): Promise<IqaFaixaRow[]> {
  return query<IqaFaixaRow>(
    `SELECT f.parametro_id, f.min_val, f.max_val, f.nota, f.classificacao, f.ordem, p.chave
     FROM iqa_faixas f
     INNER JOIN parametros p ON p.id = f.parametro_id
     WHERE f.versao = ?
     ORDER BY f.parametro_id, f.ordem`,
    [versao]
  );
}

