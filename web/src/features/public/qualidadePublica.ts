import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api';

export type CategoriaCetesb = 'otima' | 'boa' | 'regular' | 'ruim' | 'pessima';

export type ParametroCalculado = {
  chave: string;
  nome: string;
  unidade: string | null;
  valor: number;
  nota: number | null;
  status: 'Normal' | 'Alerta';
};

export type ColetaCalculada = {
  coletaId: number;
  data: string;
  pontoId: number;
  identificador: string;
  rio: string;
  latitude: number | null;
  longitude: number | null;
  iqa: number | null;
  categoria: CategoriaCetesb | null;
  categoriaLabel: string | null;
  parametrosAusentes: string[];
  conamaClasse: '1' | '2' | '3' | '4' | 'nenhuma' | null;
  conamaRotulo: string | null;
  conamaObservacao: string;
  parametros: ParametroCalculado[];
};

export type QualidadePublica = {
  criterio: { indice: string; temperatura: string; conama: string };
  resumo: {
    nColetas: number;
    nPontos: number;
    nComIndice: number;
    distribuicao: Record<CategoriaCetesb | 'semIndice', number>;
  };
  pontos: ColetaCalculada[];
  coletas: ColetaCalculada[];
};

export const CATEGORIA_COR: Record<CategoriaCetesb, string> = {
  otima: '#15803d',
  boa: '#0e7490',
  regular: '#b45309',
  ruim: '#c2410c',
  pessima: '#b91c1c',
};

export const CATEGORIA_LABEL: Record<CategoriaCetesb, string> = {
  otima: 'Ótima',
  boa: 'Boa',
  regular: 'Regular',
  ruim: 'Ruim',
  pessima: 'Péssima',
};

export function useQualidadePublica() {
  return useQuery({
    queryKey: ['public-qualidade'],
    queryFn: () => apiFetch<QualidadePublica>('/api/public/qualidade'),
  });
}

export function textoVazio(isError: boolean, vazio: boolean): string | null {
  if (isError) return 'Não foi possível carregar as coletas calculadas.';
  if (vazio) return 'Não há coletas calculadas para exibir.';
  return null;
}
