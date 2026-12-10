import { ptBR } from '../i18n/pt-BR';

export const THRESHOLDS = {
  ph: { min: 6.5, max: 8.5 },
  turbidez: { max: 60 },
} as const;

export type QualityLevel = 'good' | 'regular' | 'poor';
export type QualityClass = 'excelente' | 'boa' | 'regular' | 'ruim';

export function classifyPh(val: number): 'normal' | 'alerta' {
  if (val < THRESHOLDS.ph.min || val > THRESHOLDS.ph.max) return 'alerta';
  return 'normal';
}

export function classifyMarker(
  medias: Array<{ chave: string; media: number | null }>
): QualityLevel {
  const turb = medias.find((m) => m.chave === 'turbidez')?.media;
  const ph = medias.find((m) => m.chave === 'ph')?.media;
  if (turb != null && turb > THRESHOLDS.turbidez.max) return 'poor';
  if (ph != null && classifyPh(ph) === 'alerta') return 'poor';
  if (turb != null && turb > 10) return 'regular';
  return 'good';
}

export const MARKER_COLORS: Record<QualityLevel, string> = {
  good: '#16a34a',
  regular: '#d97706',
  poor: '#dc2626',
};

export const CLASSIFICACAO_LABEL: Record<QualityClass, string> = {
  excelente: ptBR.qualidade.excelente,
  boa: ptBR.qualidade.boa,
  regular: ptBR.qualidade.regular,
  ruim: ptBR.qualidade.ruim,
};

export const MARKER_LABELS: Record<QualityLevel, string> = {
  good: ptBR.mapa.bom,
  regular: ptBR.mapa.regular,
  poor: ptBR.mapa.ruim,
};

export function classificacaoToLevel(cls: string): QualityLevel {
  if (cls === 'ruim') return 'poor';
  if (cls === 'regular') return 'regular';
  return 'good';
}
