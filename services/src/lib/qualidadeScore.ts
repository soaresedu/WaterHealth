import {
  calcularIqaCetesb,
  categoriaCetesb,
  categoriaCetesbLabel,
  type CetesbCategoria,
} from './cetesbIqa.js';
import { indicativoConama, type ConamaIndicativo } from './conamaClasse.js';

export type QualityClass = CetesbCategoria;

export type IndicadorValor = {
  chave: string;
  nome: string;
  unidade: string | null;
  valor: number;
};

export type IndicadorAvaliado = IndicadorValor & {
  status: 'Normal' | 'Alerta';
  notaParametro: number | null;
};

export type AvaliacaoColeta = {
  iqa: number | null;
  categoria: QualityClass | null;
  categoriaLabel: string | null;
  temperaturaOmitida: true;
  parametrosAusentes: string[];
  conama: ConamaIndicativo;
  indicadores: IndicadorAvaliado[];
};

const LIMITE_CLASSE_2 = {
  ph: [6, 9] as const,
  turbidez: 100,
  od: 5,
  dbo: 5,
  coliformes: 1000,
};

function foraDaClasse2(chave: string, valor: number): boolean {
  if (chave === 'ph') return valor < LIMITE_CLASSE_2.ph[0] || valor > LIMITE_CLASSE_2.ph[1];
  if (chave === 'turbidez') return valor > LIMITE_CLASSE_2.turbidez;
  if (chave === 'od') return valor < LIMITE_CLASSE_2.od;
  if (chave === 'dbo') return valor > LIMITE_CLASSE_2.dbo;
  if (chave === 'coliformes') return valor > LIMITE_CLASSE_2.coliformes;
  return false;
}

export function avaliarColeta(indicadores: IndicadorValor[]): AvaliacaoColeta {
  const iqa = calcularIqaCetesb(indicadores);
  const notas = new Map(iqa.qi.map((q) => [q.chave, q.nota]));
  return {
    iqa: iqa.iqa,
    categoria: iqa.categoria,
    categoriaLabel: iqa.categoriaLabel,
    temperaturaOmitida: true,
    parametrosAusentes: iqa.parametrosAusentes,
    conama: indicativoConama(indicadores),
    indicadores: indicadores.map((ind) => ({
      ...ind,
      status: foraDaClasse2(ind.chave, ind.valor) ? 'Alerta' : 'Normal',
      notaParametro: notas.get(ind.chave) ?? null,
    })),
  };
}

export function notaGeral(indicadores: IndicadorValor[]): number | null {
  return calcularIqaCetesb(indicadores).iqa;
}

export function classificacaoFromNota(nota: number | null): QualityClass | null {
  if (nota == null) return null;
  return categoriaCetesb(nota);
}

export function classificacaoLabel(cls: QualityClass): string {
  return categoriaCetesbLabel(cls);
}

export function avaliarIndicadores(indicadores: IndicadorValor[]): IndicadorAvaliado[] {
  return avaliarColeta(indicadores).indicadores;
}

export function statusIndicador(chave: string, valor: number): 'Normal' | 'Alerta' {
  return foraDaClasse2(chave, valor) ? 'Alerta' : 'Normal';
}
