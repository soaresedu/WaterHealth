/**
 * IQA da CETESB (Apêndice D, 2023): média geométrica ponderada das notas qi.
 * As curvas oficiais são gráficas. As equações por trecho seguem a transcrição
 * da planilha da CETESB usada por CPRH/PNMA II e von Sperling (2007), com os
 * ajustes de continuidade conferidos com a Figura 1 (DBO, nitrogênio e pH).
 *
 * A temperatura da curva é o afastamento da temperatura de equilíbrio, que a
 * coleta não traz. Esse parâmetro fica de fora e o peso 0,10 é redistribuído
 * entre os oito parâmetros medidos. A temperatura da amostra entra só no
 * cálculo da saturação do oxigênio dissolvido.
 */

export type CetesbCategoria = 'otima' | 'boa' | 'regular' | 'ruim' | 'pessima';

export type QiParametro = {
  chave: string;
  valor: number | null;
  nota: number | null;
};

export type IqaCetesb = {
  iqa: number | null;
  categoria: CetesbCategoria | null;
  categoriaLabel: string | null;
  temperaturaOmitida: true;
  parametrosAusentes: string[];
  qi: QiParametro[];
};

const PESOS: Record<string, number> = {
  od: 0.17,
  coliformes: 0.15,
  ph: 0.12,
  dbo: 0.1,
  n_total: 0.1,
  p_total: 0.1,
  turbidez: 0.08,
  solidos_totais: 0.08,
};

const OBRIGATORIOS = Object.keys(PESOS);

function clamp(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(100, Math.max(0, n));
}

function saturacaoOxigenio(odMgL: number, tempC: number): number {
  const cs =
    (14.62 - 0.3898 * tempC + 0.006969 * tempC ** 2 - 0.00005896 * tempC ** 3) *
    1;
  const seguro = Math.max(cs, 0.01);
  return Math.max(0, (100 * odMgL) / seguro);
}

export function qiOxigenio(odMgL: number, tempC: number): number {
  const psat = saturacaoOxigenio(odMgL, tempC);
  let q: number;
  if (psat <= 50) {
    q = 3 + 0.34 * psat + 0.008095 * psat ** 2 + 1.35252e-5 * psat ** 3;
  } else if (psat <= 85) {
    q = 3 - 1.166 * psat + 0.058 * psat ** 2 - 3.803435e-4 * psat ** 3;
  } else if (psat <= 100) {
    q = 3 + 3.7745 * psat ** 0.704889;
  } else if (psat <= 140) {
    q = 3 + 2.9 * psat - 0.02496 * psat ** 2 + 5.60919e-5 * psat ** 3;
  } else {
    q = 47;
  }
  return clamp(q);
}

export function qiColiformes(col: number): number {
  if (col <= 1) return 100;
  const logC = Math.log10(col);
  if (logC <= 1) return clamp(100 - 33 * logC);
  if (logC <= 5) return clamp(100 - 37.2 * logC + 3.60743 * logC ** 2);
  return 3;
}

export function qiPh(ph: number): number {
  if (ph <= 2) return 2;
  if (ph <= 4) return clamp(13.6 - 10.6 * ph + 2.4364 * ph ** 2);
  if (ph <= 6.2) return clamp(155.5 - 77.36 * ph + 10.2481 * ph ** 2);
  if (ph <= 7) return clamp(-657.2 + 197.38 * ph - 12.9167 * ph ** 2);
  if (ph <= 8) return clamp(-427.8 + 142.05 * ph - 9.695 * ph ** 2);
  if (ph <= 8.5) return clamp(216 - 16 * ph);
  if (ph <= 9) return clamp(1_415_823 * Math.exp(-1.1507 * ph));
  if (ph <= 10) return clamp(288 - 27 * ph);
  if (ph <= 12) return clamp(633 - 106.5 * ph + 4.5 * ph ** 2);
  return 3;
}

export function qiDbo(dbo: number): number {
  const c = Math.max(dbo, 0);
  if (c <= 5) return clamp(99.96 * Math.exp(-0.1232728 * c));
  if (c <= 15) return clamp(104.67 - 31.5463 * Math.log(c));
  if (c <= 30) return clamp(4394.91 * c ** -1.99809);
  return 2;
}

export function qiNitrogenio(nt: number): number {
  const c = Math.max(nt, 0);
  if (c <= 10) return clamp(100 - 8.169 * c + 0.3059 * c ** 2);
  if (c <= 60) return clamp(101.9 - 23.1023 * Math.log(c));
  if (c <= 100) return clamp(159.3148 * Math.exp(-0.0512842 * c));
  return 1;
}

/** A curva da CETESB está em fosfato. P total elementar é convertido por 3,066. */
export function qiFosforo(pTotal: number): number {
  const c = Math.max(pTotal, 0) * 3.066;
  if (c <= 1) return clamp(99 * Math.exp(-0.91629 * c));
  if (c <= 5) return clamp(57.6 - 20.178 * c + 2.1326 * c ** 2);
  if (c <= 10) return clamp(19.8 * Math.exp(-0.13544 * c));
  return 5;
}

export function qiTurbidez(turb: number): number {
  const t = Math.max(turb, 0);
  if (t <= 25) return clamp(100.17 - 2.67 * t + 0.03775 * t ** 2);
  if (t <= 100) return clamp(84.76 * Math.exp(-0.016206 * t));
  return 5;
}

export function qiSolidos(st: number): number {
  const c = Math.max(st, 0);
  if (c <= 150) return clamp(79.75 + 0.166 * c - 0.001088 * c ** 2);
  if (c <= 500) return clamp(101.67 - 0.13917 * c);
  return 32;
}

export function categoriaCetesb(iqa: number): CetesbCategoria {
  if (iqa > 79) return 'otima';
  if (iqa > 51) return 'boa';
  if (iqa > 36) return 'regular';
  if (iqa > 19) return 'ruim';
  return 'pessima';
}

export function categoriaCetesbLabel(cat: CetesbCategoria): string {
  const map: Record<CetesbCategoria, string> = {
    otima: 'Ótima',
    boa: 'Boa',
    regular: 'Regular',
    ruim: 'Ruim',
    pessima: 'Péssima',
  };
  return map[cat];
}

function valorDe(medidas: Map<string, number>, chave: string): number | null {
  const v = medidas.get(chave);
  return v == null || !Number.isFinite(v) ? null : v;
}

export function calcularIqaCetesb(
  indicadores: Array<{ chave: string; valor: number }>
): IqaCetesb {
  const medidas = new Map(indicadores.map((i) => [i.chave, i.valor]));
  const temp = valorDe(medidas, 'temperatura') ?? valorDe(medidas, 'temperatura_c');
  const od = valorDe(medidas, 'od');
  const ausentes = OBRIGATORIOS.filter((chave) => {
    if (chave === 'od') return od == null || temp == null;
    return valorDe(medidas, chave) == null;
  });

  const qi: QiParametro[] = [
    {
      chave: 'od',
      valor: od,
      nota: od != null && temp != null ? qiOxigenio(od, temp) : null,
    },
    {
      chave: 'coliformes',
      valor: valorDe(medidas, 'coliformes'),
      nota:
        valorDe(medidas, 'coliformes') != null
          ? qiColiformes(valorDe(medidas, 'coliformes')!)
          : null,
    },
    {
      chave: 'ph',
      valor: valorDe(medidas, 'ph'),
      nota: valorDe(medidas, 'ph') != null ? qiPh(valorDe(medidas, 'ph')!) : null,
    },
    {
      chave: 'dbo',
      valor: valorDe(medidas, 'dbo'),
      nota: valorDe(medidas, 'dbo') != null ? qiDbo(valorDe(medidas, 'dbo')!) : null,
    },
    {
      chave: 'n_total',
      valor: valorDe(medidas, 'n_total'),
      nota:
        valorDe(medidas, 'n_total') != null
          ? qiNitrogenio(valorDe(medidas, 'n_total')!)
          : null,
    },
    {
      chave: 'p_total',
      valor: valorDe(medidas, 'p_total'),
      nota:
        valorDe(medidas, 'p_total') != null
          ? qiFosforo(valorDe(medidas, 'p_total')!)
          : null,
    },
    {
      chave: 'turbidez',
      valor: valorDe(medidas, 'turbidez'),
      nota:
        valorDe(medidas, 'turbidez') != null
          ? qiTurbidez(valorDe(medidas, 'turbidez')!)
          : null,
    },
    {
      chave: 'solidos_totais',
      valor: valorDe(medidas, 'solidos_totais'),
      nota:
        valorDe(medidas, 'solidos_totais') != null
          ? qiSolidos(valorDe(medidas, 'solidos_totais')!)
          : null,
    },
  ];

  if (ausentes.length) {
    return {
      iqa: null,
      categoria: null,
      categoriaLabel: null,
      temperaturaOmitida: true,
      parametrosAusentes: ausentes,
      qi,
    };
  }

  const somaPesos = OBRIGATORIOS.reduce((s, k) => s + PESOS[k]!, 0);
  let produto = 1;
  for (const item of qi) {
    const peso = PESOS[item.chave]! / somaPesos;
    produto *= (item.nota as number) ** peso;
  }
  const iqa = Math.round(produto * 10) / 10;
  const categoria = categoriaCetesb(iqa);
  return {
    iqa,
    categoria,
    categoriaLabel: categoriaCetesbLabel(categoria),
    temperaturaOmitida: true,
    parametrosAusentes: [],
    qi,
  };
}
