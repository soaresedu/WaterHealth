import type { Classification } from '../lib/classification';
import { classifyValue, referenceFor, worstClass } from '../lib/classification';
import type { Indicator, Point, Rule, Sample } from './domain';

export type PeriodKey = '3' | '6' | '12' | 'all';

export function periodStart(key: PeriodKey, latest = '2026-11-01'): string | null {
  if (key === 'all') return null;
  const [y, m] = latest.split('-').map(Number);
  const d = new Date(y!, (m ?? 1) - 1 - Number(key), 1);
  return d.toISOString().slice(0, 10);
}

export function filterSamples(
  samples: Sample[],
  opts: { from?: string | null; pointIds?: string[]; indicadorId?: string | null }
) {
  return samples.filter((s) => {
    if (opts.from && s.data < opts.from) return false;
    if (opts.pointIds && opts.pointIds.length && !opts.pointIds.includes(s.pontoId)) return false;
    if (opts.indicadorId && s.indicadorId !== opts.indicadorId) return false;
    return true;
  });
}

export function latestSamples(samples: Sample[], pontoId?: string) {
  const map = new Map<string, Sample>();
  for (const s of samples) {
    if (pontoId && s.pontoId !== pontoId) continue;
    const key = `${s.pontoId}:${s.indicadorId}`;
    const prev = map.get(key);
    if (!prev || s.data > prev.data) map.set(key, s);
  }
  return [...map.values()];
}

export function classOf(sample: Sample, rules: Rule[]): Classification | null {
  return classifyValue(
    sample.valor,
    rules.filter((r) => r.indicadorId === sample.indicadorId)
  );
}

export type PointSummary = {
  point: Point;
  counts: Record<Classification, number>;
  worst: Classification | null;
  ultimaColeta: string | null;
  latest: Array<{ indicator: Indicator; sample: Sample; classe: Classification | null }>;
};

export function summarizePoint(
  point: Point,
  samples: Sample[],
  indicators: Indicator[],
  rules: Rule[],
  indicadorId?: string | null
): PointSummary {
  const active = indicators.filter((i) => i.ativo && (!indicadorId || i.id === indicadorId));
  const latest = latestSamples(samples, point.id);
  const rows = active.map((indicator) => {
    const sample = latest.find((s) => s.indicadorId === indicator.id);
    const classe = sample ? classOf(sample, rules) : null;
    return sample ? { indicator, sample, classe } : null;
  }).filter((r): r is PointSummary['latest'][number] => r != null);

  const counts: Record<Classification, number> = { adequado: 0, atencao: 0, fora: 0 };
  for (const row of rows) {
    if (row.classe) counts[row.classe] += 1;
  }
  const ultimaColeta = rows.reduce<string | null>((acc, row) => {
    if (!acc || row.sample.data > acc) return row.sample.data;
    return acc;
  }, null);

  return {
    point,
    counts,
    worst: worstClass(rows.map((r) => r.classe)),
    ultimaColeta,
    latest: rows,
  };
}

export function distribution(samples: Sample[], rules: Rule[]) {
  const counts: Record<Classification, number> = { adequado: 0, atencao: 0, fora: 0 };
  for (const s of samples) {
    const c = classOf(s, rules);
    if (c) counts[c] += 1;
  }
  return counts;
}

export function referenceBand(indicadorId: string, rules: Rule[]) {
  return referenceFor(indicadorId, rules);
}

export function coletaCount(samples: Sample[], pontoId: string) {
  return new Set(samples.filter((s) => s.pontoId === pontoId).map((s) => s.data)).size;
}
