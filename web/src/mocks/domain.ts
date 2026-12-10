import type { Classification, RuleOperator } from '../lib/classification';

export type IndicatorType = 'fisico' | 'quimico' | 'biologico';
export type UserRole = 'administrador' | 'operador';

export type Indicator = {
  id: string;
  nome: string;
  codigo: string;
  descricao: string;
  unidade: string;
  tipo: IndicatorType;
  ativo: boolean;
  updatedAt: string;
};

export type Rule = {
  id: string;
  indicadorId: string;
  operador: RuleOperator;
  min: number | null;
  max: number | null;
  classificacao: Classification;
  descricao: string;
  fonte: string;
  observacao: string;
  ativo: boolean;
  updatedAt: string;
};

export type Point = {
  id: string;
  codigo: string;
  nome: string;
  regiao: string;
  municipio: string;
  latitude: number;
  longitude: number;
  descricao: string;
  ativo: boolean;
};

export type Sample = {
  id: string;
  pontoId: string;
  indicadorId: string;
  data: string;
  valor: number;
};

export type AdminUser = {
  id: string;
  nome: string;
  email: string;
  perfil: UserRole;
  ativo: boolean;
  ultimoAcesso: string;
};

export type AuditEntry = {
  id: string;
  data: string;
  usuario: string;
  entidade: string;
  acao: string;
  resumo: string;
};

export type ImportRecord = {
  id: string;
  data: string;
  arquivo: string;
  linhas: number;
  status: 'sucesso' | 'com_erros';
  problemas: string[];
};

export const MONTHS = Array.from({ length: 12 }, (_, i) => {
  const d = new Date(2025, 11 + i, 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}-01`;
});

export const INDICATORS: Indicator[] = [
  {
    id: 'ind-ph',
    nome: 'pH',
    codigo: 'PH',
    descricao: 'Potencial hidrogeniônico da amostra.',
    unidade: '',
    tipo: 'quimico',
    ativo: true,
    updatedAt: '2026-09-12T14:20:00',
  },
  {
    id: 'ind-turb',
    nome: 'Turbidez',
    codigo: 'TURBIDEZ',
    descricao: 'Atenuação da luz por sólidos em suspensão.',
    unidade: 'NTU',
    tipo: 'fisico',
    ativo: true,
    updatedAt: '2026-08-02T09:10:00',
  },
  {
    id: 'ind-od',
    nome: 'Oxigênio dissolvido',
    codigo: 'OD',
    descricao: 'Oxigênio disponível para a vida aquática.',
    unidade: 'mg/L',
    tipo: 'quimico',
    ativo: true,
    updatedAt: '2026-07-18T11:00:00',
  },
  {
    id: 'ind-dbo',
    nome: 'DBO',
    codigo: 'DBO',
    descricao: 'Demanda bioquímica de oxigênio em 5 dias.',
    unidade: 'mg/L',
    tipo: 'quimico',
    ativo: true,
    updatedAt: '2026-06-30T16:40:00',
  },
  {
    id: 'ind-coli',
    nome: 'Coliformes termotolerantes',
    codigo: 'COLI',
    descricao: 'Indicador de contaminação fecal.',
    unidade: 'NMP/100mL',
    tipo: 'biologico',
    ativo: true,
    updatedAt: '2026-10-01T08:15:00',
  },
];

const FONTE = 'CONAMA 357/2005';

export const RULES: Rule[] = [
  rule('r-ph-ok', 'ind-ph', 'entre', 6, 9, 'adequado', 'Faixa para águas doces classe 2'),
  rule('r-ph-at', 'ind-ph', 'entre', 5.5, 5.99, 'atencao', 'Abaixo da faixa, próximo ao limite'),
  rule('r-ph-at2', 'ind-ph', 'entre', 9.01, 9.5, 'atencao', 'Acima da faixa, próximo ao limite'),
  rule('r-ph-lo', 'ind-ph', 'menor_igual', null, 5.49, 'fora', 'Abaixo da referência'),
  rule('r-ph-hi', 'ind-ph', 'maior_igual', 9.51, null, 'fora', 'Acima da referência'),
  rule('r-tu-ok', 'ind-turb', 'menor_igual', null, 40, 'adequado', 'Turbidez baixa'),
  rule('r-tu-at', 'ind-turb', 'entre', 40.01, 100, 'atencao', 'Até o limite da classe 2'),
  rule('r-tu-fo', 'ind-turb', 'maior_igual', 100.01, null, 'fora', 'Acima de 100 NTU'),
  rule('r-od-ok', 'ind-od', 'maior_igual', 6, null, 'adequado', 'OD confortável para biota'),
  rule('r-od-at', 'ind-od', 'entre', 5, 5.99, 'atencao', 'Próximo do mínimo da classe 2'),
  rule('r-od-fo', 'ind-od', 'menor_igual', null, 4.99, 'fora', 'Abaixo de 5 mg/L'),
  rule('r-dbo-ok', 'ind-dbo', 'menor_igual', null, 5, 'adequado', 'DBO até 5 mg/L'),
  rule('r-dbo-at', 'ind-dbo', 'entre', 5.01, 10, 'atencao', 'Carga orgânica elevada'),
  rule('r-dbo-fo', 'ind-dbo', 'maior_igual', 10.01, null, 'fora', 'Acima de 10 mg/L'),
  rule('r-co-ok', 'ind-coli', 'menor_igual', null, 1000, 'adequado', 'Até 1000 NMP/100mL'),
  rule('r-co-at', 'ind-coli', 'entre', 1000.01, 4000, 'atencao', 'Acima do limite de classe 2'),
  rule('r-co-fo', 'ind-coli', 'maior_igual', 4000.01, null, 'fora', 'Contaminação elevada'),
];

function rule(
  id: string,
  indicadorId: string,
  operador: RuleOperator,
  min: number | null,
  max: number | null,
  classificacao: Classification,
  descricao: string
): Rule {
  return {
    id,
    indicadorId,
    operador,
    min,
    max,
    classificacao,
    descricao,
    fonte: FONTE,
    observacao: '',
    ativo: true,
    updatedAt: '2026-09-28T14:32:00',
  };
}

export const POINTS: Point[] = [
  pt('pt-1', 'TIET-01', 'Tietê — Ponte das Bandeiras', 'Alto Tietê', 'São Paulo', -23.525, -46.628, 'Trecho urbano central.'),
  pt('pt-2', 'TIET-02', 'Tietê — Barra Bonita', 'Médio Tietê', 'Barra Bonita', -22.495, -48.558, 'Reservatório a jusante da capital.'),
  pt('pt-3', 'PINH-01', 'Pinheiros — Cidade Universitária', 'Alto Tietê', 'São Paulo', -23.559, -46.73, 'Canal Pinheiros, margem da USP.'),
  pt('pt-4', 'PARA-01', 'Paraíba do Sul — Resende', 'Paraíba do Sul', 'Resende', -22.469, -44.447, 'Trecho de cabeceira fluminense.'),
  pt('pt-5', 'PARA-02', 'Paraíba do Sul — Campos', 'Paraíba do Sul', 'Campos dos Goytacazes', -21.755, -41.324, 'Baixo curso, antes da foz.'),
  pt('pt-6', 'DOCE-01', 'Doce — Governador Valadares', 'Rio Doce', 'Governador Valadares', -18.851, -41.949, 'Calha principal em Minas Gerais.'),
  pt('pt-7', 'SFRA-01', 'São Francisco — Pirapora', 'São Francisco', 'Pirapora', -17.355, -44.944, 'Alto-médio São Francisco.'),
  pt('pt-8', 'SFRA-02', 'São Francisco — Juazeiro', 'São Francisco', 'Juazeiro', -9.416, -40.503, 'Submédio, divisa BA/PE.'),
  pt('pt-9', 'GUAI-01', 'Guaíba — Porto Alegre', 'Guaíba', 'Porto Alegre', -30.034, -51.23, 'Orla central do Guaíba.'),
  pt('pt-10', 'NEGR-01', 'Negro — Manaus', 'Amazônia', 'Manaus', -3.119, -60.021, 'Encontro das águas, margem esquerda.'),
];

function pt(
  id: string,
  codigo: string,
  nome: string,
  regiao: string,
  municipio: string,
  latitude: number,
  longitude: number,
  descricao: string
): Point {
  return { id, codigo, nome, regiao, municipio, latitude, longitude, descricao, ativo: true };
}

const POLLUTION = [0.82, 0.62, 0.9, 0.34, 0.48, 0.58, 0.22, 0.3, 0.42, 0.12];

function sampleValue(indicadorId: string, pollution: number, monthIndex: number): number {
  const wave = Math.sin(monthIndex / 2 + pollution * 4) * 0.08;
  const p = Math.min(1, Math.max(0, pollution + wave));
  if (indicadorId === 'ind-ph') return round(7.15 - p * 1.7 + Math.cos(monthIndex) * 0.15, 2);
  if (indicadorId === 'ind-turb') return round(6 + p * 150, 1);
  if (indicadorId === 'ind-od') return round(8.4 - p * 5.2, 2);
  if (indicadorId === 'ind-dbo') return round(1.8 + p * 14, 2);
  return round(180 * Math.pow(18, p), 0);
}

function round(n: number, d: number) {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}

export const SAMPLES: Sample[] = POINTS.flatMap((point, pi) =>
  INDICATORS.flatMap((ind) =>
    MONTHS.map((data, mi) => ({
      id: `${point.id}-${ind.id}-${data}`,
      pontoId: point.id,
      indicadorId: ind.id,
      data,
      valor: sampleValue(ind.id, POLLUTION[pi] ?? 0.3, mi),
    }))
  )
);

export const USERS: AdminUser[] = [
  {
    id: 'u-1',
    nome: 'Ana Ribeiro',
    email: 'ana.ribeiro@hydrometric.dev',
    perfil: 'administrador',
    ativo: true,
    ultimoAcesso: '2026-11-04T09:12:00',
  },
  {
    id: 'u-2',
    nome: 'Carlos Menezes',
    email: 'carlos.menezes@hydrometric.dev',
    perfil: 'operador',
    ativo: true,
    ultimoAcesso: '2026-11-03T18:40:00',
  },
  {
    id: 'u-3',
    nome: 'Lívia Campos',
    email: 'livia.campos@hydrometric.dev',
    perfil: 'operador',
    ativo: false,
    ultimoAcesso: '2026-08-19T11:05:00',
  },
];

export const AUDIT: AuditEntry[] = [
  {
    id: 'a-1',
    data: '2026-09-28T14:32:00',
    usuario: 'Ana Ribeiro',
    entidade: 'Regra de classificação',
    acao: 'alteração',
    resumo: 'Alterou a faixa de pH adequado de 6,0–9,0 para 6,0–9,0 (fonte CONAMA 357/2005).',
  },
  {
    id: 'a-2',
    data: '2026-10-02T10:18:00',
    usuario: 'Carlos Menezes',
    entidade: 'Importação',
    acao: 'importação',
    resumo: 'Importou campanha_outubro.xlsx com 48 resultados.',
  },
  {
    id: 'a-3',
    data: '2026-10-15T16:05:00',
    usuario: 'Ana Ribeiro',
    entidade: 'Ponto de coleta',
    acao: 'criação',
    resumo: 'Cadastrou o ponto NEGR-01 (Negro — Manaus).',
  },
];

export const IMPORTS: ImportRecord[] = [
  {
    id: 'imp-1',
    data: '2026-10-02T10:18:00',
    arquivo: 'campanha_outubro.xlsx',
    linhas: 48,
    status: 'sucesso',
    problemas: [],
  },
  {
    id: 'imp-2',
    data: '2026-09-11T08:44:00',
    arquivo: 'campanha_setembro.xlsx',
    linhas: 52,
    status: 'com_erros',
    problemas: ['Linha 18: PH inválido: abc', 'Linha 42: Data inválida'],
  },
];

export const DEMO_EMAIL = USERS[0]!.email;
