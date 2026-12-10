export type Classification = 'adequado' | 'atencao' | 'fora';

export type RuleOperator = 'entre' | 'menor_igual' | 'maior_igual';

export type RuleLike = {
  id: string;
  indicadorId: string;
  operador: RuleOperator;
  min: number | null;
  max: number | null;
  classificacao: Classification;
  fonte: string;
  ativo: boolean;
};

export const CLASSIFICATION_LABEL: Record<Classification, string> = {
  adequado: 'Adequado',
  atencao: 'Atenção',
  fora: 'Fora da referência',
};

export const CLASSIFICATION_COLOR: Record<Classification, string> = {
  adequado: '#15803d',
  atencao: '#b45309',
  fora: '#b91c1c',
};

const SEVERITY: Record<Classification, number> = {
  fora: 3,
  atencao: 2,
  adequado: 1,
};

export function ruleMatches(rule: RuleLike, value: number): boolean {
  if (rule.operador === 'entre') {
    const min = rule.min ?? Number.NEGATIVE_INFINITY;
    const max = rule.max ?? Number.POSITIVE_INFINITY;
    return value >= min && value <= max;
  }
  if (rule.operador === 'menor_igual') {
    return rule.max != null && value <= rule.max;
  }
  return rule.min != null && value >= rule.min;
}

export function classifyValue(value: number, rules: RuleLike[]): Classification | null {
  const hits = rules.filter((r) => r.ativo && ruleMatches(r, value));
  if (!hits.length) return null;
  hits.sort((a, b) => SEVERITY[b.classificacao] - SEVERITY[a.classificacao]);
  return hits[0]!.classificacao;
}

export function referenceFor(indicadorId: string, rules: RuleLike[]): RuleLike | undefined {
  return rules.find((r) => r.ativo && r.indicadorId === indicadorId && r.classificacao === 'adequado');
}

export function formatFaixa(rule: RuleLike | undefined): string {
  if (!rule) return 'Sem faixa cadastrada';
  if (rule.operador === 'entre') return `${fmt(rule.min)} – ${fmt(rule.max)}`;
  if (rule.operador === 'menor_igual') return `≤ ${fmt(rule.max)}`;
  return `≥ ${fmt(rule.min)}`;
}

function fmt(n: number | null): string {
  if (n == null) return '—';
  return n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

function bounds(rule: RuleLike): [number, number] {
  if (rule.operador === 'menor_igual') return [Number.NEGATIVE_INFINITY, rule.max ?? Infinity];
  if (rule.operador === 'maior_igual') return [rule.min ?? -Infinity, Number.POSITIVE_INFINITY];
  return [rule.min ?? -Infinity, rule.max ?? Infinity];
}

export function rulesOverlap(a: RuleLike, b: RuleLike): boolean {
  if (a.indicadorId !== b.indicadorId || a.id === b.id) return false;
  const [a0, a1] = bounds(a);
  const [b0, b1] = bounds(b);
  return a0 <= b1 && b0 <= a1;
}

export function conflictingRules(rules: RuleLike[]): Array<[RuleLike, RuleLike]> {
  const active = rules.filter((r) => r.ativo);
  const pairs: Array<[RuleLike, RuleLike]> = [];
  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      if (rulesOverlap(active[i]!, active[j]!)) pairs.push([active[i]!, active[j]!]);
    }
  }
  return pairs;
}

export function worstClass(classes: Array<Classification | null>): Classification | null {
  const present = classes.filter((c): c is Classification => c != null);
  if (!present.length) return null;
  return present.sort((a, b) => SEVERITY[b] - SEVERITY[a])[0]!;
}
