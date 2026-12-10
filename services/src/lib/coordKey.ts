/** Agrupa coordenadas com 6 casas decimais (~11 cm). */
export function roundCoord(n: number | string | null | undefined): number | null {
  if (n == null || n === '') return null;
  const v = Number(n);
  if (!Number.isFinite(v)) return null;
  return Math.round(v * 1e6) / 1e6;
}

export function buildCoordKey(lat: number | string | null, lng: number | string | null): string | null {
  const la = roundCoord(lat);
  const lo = roundCoord(lng);
  if (la == null || lo == null) return null;
  return `${la},${lo}`;
}

export function parseCoordKey(coordKey: string): { lat: number; lng: number } {
  const decoded = decodeURIComponent(coordKey);
  const [latStr, lngStr] = decoded.split(',');
  const lat = Number(latStr);
  const lng = Number(lngStr);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error('coordKey inválido');
  }
  return { lat, lng };
}
