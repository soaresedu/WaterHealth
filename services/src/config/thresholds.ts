export const THRESHOLDS = {
  ph: { min: 6.5, max: 8.5 },
  turbidez: { max: 60 },
  od: { min: 5 },
} as const;

export type QualityClass = 'otima' | 'boa' | 'regular' | 'ruim' | 'pessima';

export function classifyPh(val: number): 'normal' | 'alerta' {
  if (val < THRESHOLDS.ph.min || val > THRESHOLDS.ph.max) return 'alerta';
  return 'normal';
}

export function classifyTurbidez(val: number): 'normal' | 'alerta' {
  return val > THRESHOLDS.turbidez.max ? 'alerta' : 'normal';
}

export function iqaNotaToQuality(nota: number): QualityClass {
  if (nota > 79) return 'otima';
  if (nota > 51) return 'boa';
  if (nota > 36) return 'regular';
  if (nota > 19) return 'ruim';
  return 'pessima';
}
