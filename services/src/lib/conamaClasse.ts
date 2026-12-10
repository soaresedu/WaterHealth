/**
 * Indicativo da Resolução CONAMA nº 357/2005 para águas doces, apenas com os
 * parâmetros medidos que têm limite numérico independente do tipo de ambiente.
 * Não é o enquadramento do trecho. A classe especial não é testada.
 * Coliformes da classe 3 usam 2.500/100 mL, limite da recreação de contato secundário.
 */

export type ClasseConama = '1' | '2' | '3' | '4' | 'nenhuma';

export type ConamaIndicativo = {
  classe: ClasseConama | null;
  rotulo: string | null;
  observacao: string;
};

type Limites = {
  ph: [number, number];
  od: number;
  turbidez: number | null;
  dbo: number | null;
  coliformes: number | null;
};

const CLASSES: Array<{ classe: Exclude<ClasseConama, 'nenhuma'>; limites: Limites }> = [
  { classe: '1', limites: { ph: [6, 9], od: 6, turbidez: 40, dbo: 3, coliformes: 200 } },
  { classe: '2', limites: { ph: [6, 9], od: 5, turbidez: 100, dbo: 5, coliformes: 1000 } },
  { classe: '3', limites: { ph: [6, 9], od: 4, turbidez: 100, dbo: 10, coliformes: 2500 } },
  { classe: '4', limites: { ph: [6, 9], od: 2, turbidez: null, dbo: null, coliformes: null } },
];

function passa(valor: number | null, limite: number | [number, number] | null): boolean {
  if (valor == null || limite == null) return true;
  if (Array.isArray(limite)) return valor >= limite[0] && valor <= limite[1];
  return valor >= limite;
}

function passaTeto(valor: number | null, teto: number | null): boolean {
  if (valor == null || teto == null) return true;
  return valor <= teto;
}

export function indicativoConama(
  medidas: Array<{ chave: string; valor: number }>
): ConamaIndicativo {
  const map = new Map(medidas.map((m) => [m.chave, m.valor]));
  const ph = map.get('ph') ?? null;
  const od = map.get('od') ?? null;
  const turbidez = map.get('turbidez') ?? null;
  const dbo = map.get('dbo') ?? null;
  const coliformes = map.get('coliformes') ?? null;
  const presentes = [ph, od, turbidez, dbo, coliformes].some((v) => v != null);

  const observacao =
    'Indicativo apenas para os parâmetros medidos com limite na Resolução CONAMA nº 357/2005. Não substitui o enquadramento do trecho. Coliformes da classe 3 usam 2.500 por 100 mL, da recreação de contato secundário. Nitrogênio e fósforo ficam de fora porque o limite depende de a água ser de rio ou de lago.';

  if (!presentes) {
    return { classe: null, rotulo: null, observacao };
  }

  for (const item of CLASSES) {
    const ok =
      passa(ph, item.limites.ph) &&
      passa(od, item.limites.od) &&
      passaTeto(turbidez, item.limites.turbidez) &&
      passaTeto(dbo, item.limites.dbo) &&
      passaTeto(coliformes, item.limites.coliformes);
    if (ok) {
      return {
        classe: item.classe,
        rotulo: `Classe ${item.classe}`,
        observacao,
      };
    }
  }

  return {
    classe: 'nenhuma',
    rotulo: 'Nenhuma classe numérica',
    observacao,
  };
}
