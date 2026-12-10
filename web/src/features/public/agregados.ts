import type { ColetaCalculada, CategoriaCetesb } from './qualidadePublica';

const REFERENCIA_CLASSE_2 = new Set(['ph', 'turbidez', 'od', 'dbo', 'coliformes']);

export function diaDaColeta(data: string): string {
  return data.slice(0, 10);
}

export function recortarColetas(
  coletas: ColetaCalculada[],
  rio: string,
  de: string,
  ate: string
): ColetaCalculada[] {
  return coletas.filter((c) => {
    if (rio !== 'todos' && c.rio !== rio) return false;
    const dia = diaDaColeta(c.data);
    if (de && dia < de) return false;
    if (ate && dia > ate) return false;
    return true;
  });
}

export function ultimasPorPonto(coletas: ColetaCalculada[]): ColetaCalculada[] {
  const mapa = new Map<number, ColetaCalculada>();
  for (const c of coletas) {
    const prev = mapa.get(c.pontoId);
    if (!prev || diaDaColeta(c.data) > diaDaColeta(prev.data)) mapa.set(c.pontoId, c);
  }
  return [...mapa.values()].sort((a, b) => a.identificador.localeCompare(b.identificador, 'pt-BR'));
}

export function contarClasses(coletas: ColetaCalculada[]) {
  const dist: Record<'1' | '2' | '3' | '4' | 'nenhuma' | 'semClasse', number> = {
    '1': 0,
    '2': 0,
    '3': 0,
    '4': 0,
    nenhuma: 0,
    semClasse: 0,
  };
  for (const c of coletas) {
    if (c.conamaClasse) dist[c.conamaClasse] += 1;
    else dist.semClasse += 1;
  }
  return dist;
}

export function contarCategorias(coletas: ColetaCalculada[]) {
  const dist: Record<CategoriaCetesb | 'semIndice', number> = {
    otima: 0,
    boa: 0,
    regular: 0,
    ruim: 0,
    pessima: 0,
    semIndice: 0,
  };
  for (const c of coletas) {
    if (c.categoria) dist[c.categoria] += 1;
    else dist.semIndice += 1;
  }
  return dist;
}

export function mediaMensal(coletas: ColetaCalculada[]) {
  const porMes = new Map<string, { soma: number; n: number }>();
  for (const c of coletas) {
    if (c.iqa == null) continue;
    const mes = diaDaColeta(c.data).slice(0, 7);
    const row = porMes.get(mes) ?? { soma: 0, n: 0 };
    row.soma += c.iqa;
    row.n += 1;
    porMes.set(mes, row);
  }
  return [...porMes.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([mes, row]) => ({
      mes,
      rotulo: rotuloMes(mes),
      media: Math.round((row.soma / row.n) * 10) / 10,
      n: row.n,
    }));
}

export function rotuloMes(mes: string): string {
  const [ano, m] = mes.split('-');
  if (!ano || !m) return mes;
  const nome = new Date(Number(ano), Number(m) - 1, 1).toLocaleDateString('pt-BR', { month: 'short' });
  return `${nome.replace('.', '')} ${ano.slice(2)}`;
}

export function chavesMedidas(coletas: ColetaCalculada[]): number {
  const chaves = new Set<string>();
  for (const c of coletas) {
    for (const p of c.parametros) chaves.add(p.chave);
  }
  return chaves.size;
}

export function dentroDaReferencia(coletas: ColetaCalculada[]) {
  let dentro = 0;
  let total = 0;
  for (const c of coletas) {
    for (const p of c.parametros) {
      if (!REFERENCIA_CLASSE_2.has(p.chave)) continue;
      total += 1;
      if (p.status === 'Normal') dentro += 1;
    }
  }
  return {
    dentro,
    total,
    percentual: total === 0 ? null : (dentro / total) * 100,
  };
}

export type SaidaReferencia = {
  chave: string;
  nome: string;
  alertas: number;
  total: number;
  percentual: number;
};

export function saidasDaReferencia(coletas: ColetaCalculada[]): SaidaReferencia[] {
  const mapa = new Map<string, { chave: string; nome: string; alertas: number; total: number }>();
  for (const c of coletas) {
    for (const p of c.parametros) {
      if (!REFERENCIA_CLASSE_2.has(p.chave)) continue;
      const row = mapa.get(p.chave) ?? { chave: p.chave, nome: p.nome, alertas: 0, total: 0 };
      row.nome = p.nome;
      row.total += 1;
      if (p.status === 'Alerta') row.alertas += 1;
      mapa.set(p.chave, row);
    }
  }
  return [...mapa.values()]
    .map((row) => ({
      ...row,
      percentual: row.total === 0 ? 0 : (row.alertas / row.total) * 100,
    }))
    .sort((a, b) => b.alertas - a.alertas || b.percentual - a.percentual || a.nome.localeCompare(b.nome, 'pt-BR'));
}

export function periodoDisponivel(coletas: ColetaCalculada[]): { de: string; ate: string } | null {
  if (coletas.length === 0) return null;
  let de = diaDaColeta(coletas[0]!.data);
  let ate = de;
  for (const c of coletas) {
    const dia = diaDaColeta(c.data);
    if (dia < de) de = dia;
    if (dia > ate) ate = dia;
  }
  return { de, ate };
}

export function foraDaReferencia(coleta: ColetaCalculada): string[] {
  return coleta.parametros.filter((p) => REFERENCIA_CLASSE_2.has(p.chave) && p.status === 'Alerta').map((p) => p.nome);
}
