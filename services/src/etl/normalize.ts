import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

type ColumnMap = {
  fixed: Record<string, string[]>;
  paramAliases?: Record<string, string[]>;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const columnMap = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../../config/etlColumnMap.json'), 'utf8')
) as ColumnMap;

export type HeaderMapEntry =
  | { type: 'fixed'; key: string }
  | { type: 'param'; chave: string; nome: string };

const FIXED_KEYS = new Map<string, string>();
for (const [k, list] of Object.entries(columnMap.fixed)) {
  for (const h of list) {
    FIXED_KEYS.set(normalizeHeader(h), k);
  }
}

const PARAM_ALIASES = new Map<string, string>();
if (columnMap.paramAliases) {
  for (const [chave, list] of Object.entries(columnMap.paramAliases)) {
    for (const h of list) {
      PARAM_ALIASES.set(normalizeHeader(h), chave);
    }
  }
}

export function normalizeHeader(s: unknown): string {
  return String(s)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[áàâã]/g, 'a')
    .replace(/[éèê]/g, 'e')
    .replace(/[íì]/g, 'i')
    .replace(/[óòôõ]/g, 'o')
    .replace(/[úù]/g, 'u')
    .replace(/ç/g, 'c');
}

/** "coluna" → chave de parâmetro (slug) para EAV */
export function headerToChave(h: unknown): string {
  const norm = normalizeHeader(h);
  const alias = PARAM_ALIASES.get(norm);
  if (alias) return alias;
  return (
    norm
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 100) || 'param'
  );
}

export function mapFixedKey(header: unknown): string | null {
  const norm = normalizeHeader(header);
  if (FIXED_KEYS.has(norm)) return FIXED_KEYS.get(norm)!;
  if (norm.includes('ponto') && !norm.includes('coord')) return 'ponto';
  if (norm === 'long' || norm === 'long.' || norm.startsWith('long ')) return 'lng';
  if (norm.startsWith('lat') && norm.length <= 6) return 'lat';
  if (norm.includes('ano') && norm.includes('coleta')) return 'data';
  if (norm === 'ano' || norm === 'year') return 'data';
  return null;
}

export function mapHeaders(cells: unknown[]): Array<HeaderMapEntry | null> {
  const n = Math.max(0, cells.length);
  const byIdx: Array<HeaderMapEntry | null> = new Array(n).fill(null);
  for (let i = 0; i < n; i++) {
    const c = cells[i];
    if (c == null || String(c).trim() === '') continue;
    const fix = mapFixedKey(c);
    if (fix) {
      byIdx[i] = { type: 'fixed', key: fix };
    } else {
      const nome = String(c).trim();
      byIdx[i] = { type: 'param', chave: headerToChave(c), nome };
    }
  }
  return byIdx;
}

/** Número BR: vírgula decimal, espaços, notação "5,8 X 10^2" */
export function parseNumber(v: unknown): number | null {
  if (v == null || v === '') return null;
  if (typeof v === 'number' && !Number.isNaN(v)) return v;

  let s = String(v).trim();
  if (!s) return null;

  const sci = s.match(
    /^([\d,.]+)\s*[xX×]\s*10\s*[\^]?\s*(-?\d+)\s*$/i
  );
  if (sci) {
    const mantissa = parseDecimal(sci[1]!);
    const exp = parseInt(sci[2]!, 10);
    if (mantissa != null && Number.isFinite(exp)) {
      return mantissa * Math.pow(10, exp);
    }
  }

  return parseDecimal(s);
}

function parseDecimal(s: string): number | null {
  let t = s.replace(/\s/g, '');
  if (!t) return null;
  if (t.includes(',') && t.includes('.')) {
    t = t.replace(/\./g, '').replace(',', '.');
  } else if (t.includes(',')) {
    t = t.replace(',', '.');
  }
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : null;
}

/** Coordenada: "14,64847S" / "39,34476W" → negativo no hemisfério S/O */
export function parseCoordinate(v: unknown): number | null {
  if (v == null || v === '') return null;
  if (typeof v === 'number' && !Number.isNaN(v)) return v;

  let s = String(v).trim().replace(/\s/g, '');
  const hemiMatch = s.match(/([NSOLWE])$/i);
  let sign = 1;
  if (hemiMatch) {
    const h = hemiMatch[1]!.toUpperCase();
    if (h === 'S' || h === 'W' || h === 'O') sign = -1;
    s = s.slice(0, -hemiMatch[0].length);
  }

  const n = parseDecimal(s);
  if (n == null) return null;
  return sign * Math.abs(n);
}

export function parseDateValue(v: unknown): string | null {
  if (v == null || v === '') return null;
  if (v instanceof Date && !Number.isNaN(v.getTime())) {
    return v.toISOString().slice(0, 10);
  }
  if (typeof v === 'number') {
    if (v > 20000 && v < 100000) {
      const d = new Date(Math.round((v - 25569) * 86400 * 1000));
      return d.toISOString().slice(0, 10);
    }
    if (Number.isInteger(v) && v >= 1900 && v <= 2100) {
      return `${v}-01-01`;
    }
  }

  const s = String(v).trim();
  if (/^\d{4}$/.test(s)) return `${s}-01-01`;

  const m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
  if (m) {
    const dRaw = m[1];
    const moRaw = m[2];
    const yRaw = m[3];
    if (!dRaw || !moRaw || !yRaw) return null;
    const d = dRaw.padStart(2, '0');
    const mo = moRaw.padStart(2, '0');
    const y = yRaw.length === 2 ? `20${yRaw}` : yRaw;
    return `${y}-${mo}-${d}`;
  }
  const m2 = s.match(/^(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})/);
  if (m2) {
    const y = m2[1];
    const mo = m2[2];
    const d = m2[3];
    if (!y || !mo || !d) return null;
    return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  const d3 = new Date(s);
  if (!Number.isNaN(d3.getTime())) return d3.toISOString().slice(0, 10);
  return null;
}

/** Deriva nome do rio a partir do código do ponto (ex.: 1ALM-200 → Rio ALM) */
export function deriveRioFromPonto(ponto: string): string {
  const trimmed = ponto.trim();
  const m = trimmed.match(/^[0-9]*([A-Za-zÀ-ÿ]+)/);
  if (m?.[1]) return `Rio ${m[1].toUpperCase()}`;
  const beforeDash = trimmed.split('-')[0];
  if (beforeDash && beforeDash.length >= 2) return `Rio ${beforeDash}`;
  return 'Rio Importado';
}

export type SheetLayout = {
  headerCells: string[];
  dataStartRow: number;
};

const SUBHEADER_KEYS = new Set(['lat', 'lng', 'long', 'latitude', 'longitude']);

/** Detecta cabeçalho em 1 ou 2 linhas (ex.: "Coordenadas" + Lat/Long) */
export function resolveSheetLayout(matrix: unknown[][]): SheetLayout {
  if (!matrix.length) {
    return { headerCells: [], dataStartRow: 0 };
  }

  if (matrix.length >= 2) {
    const r0 = matrix[0] || [];
    const r1 = matrix[1] || [];
    const r0HasPonto = r0.some((c) => mapFixedKey(c) === 'ponto');
    const r1HasLatLong = r1.some((c) => {
      const k = mapFixedKey(c);
      return k === 'lat' || k === 'lng';
    });
    if (r0HasPonto && r1HasLatLong) {
      return {
        headerCells: mergeHeaderRows(matrix, [0, 1]),
        dataStartRow: 2,
      };
    }
  }

  const scanRows = Math.min(4, matrix.length);
  let bestDataStart = 1;
  let bestHeaderRows: number[] = [0];
  let bestScore = -1;

  for (let dataStart = 1; dataStart <= scanRows; dataStart++) {
    for (let hEnd = 0; hEnd < dataStart; hEnd++) {
      const headerRows: number[] = [];
      for (let r = 0; r <= hEnd; r++) headerRows.push(r);
      const headerCells = mergeHeaderRows(matrix, headerRows);
      const colMap = mapHeaders(headerCells);
      const hasPonto = colMap.some((c) => c?.type === 'fixed' && c.key === 'ponto');
      const hasData = colMap.some((c) => c?.type === 'fixed' && c.key === 'data');
      if (!hasPonto) continue;

      let okRows = 0;
      const sampleEnd = Math.min(matrix.length, dataStart + 6);
      for (let r = dataStart; r < sampleEnd; r++) {
        const line = matrix[r] || [];
        if (!line.some((c) => c != null && c !== '')) continue;
        const fixed: Record<string, unknown> = {};
        for (let c = 0; c < colMap.length; c++) {
          const cm = colMap[c];
          if (cm?.type === 'fixed') fixed[cm.key] = line[c];
        }
        const ponto = String(fixed.ponto ?? '').trim();
        const data = parseDateValue(fixed.data);
        if (ponto && data) okRows++;
      }

      const score = (hasPonto ? 10 : 0) + (hasData ? 5 : 0) + okRows;
      if (score > bestScore) {
        bestScore = score;
        bestDataStart = dataStart;
        bestHeaderRows = headerRows;
      }
    }
  }

  return {
    headerCells: mergeHeaderRows(matrix, bestHeaderRows),
    dataStartRow: bestDataStart,
  };
}

function mergeHeaderRows(matrix: unknown[][], headerRows: number[]): string[] {
  const maxCols = Math.max(
    0,
    ...headerRows.map((r) => (matrix[r] || []).length),
    ...matrix.slice(0, 3).map((row) => row.length)
  );
  const combined: string[] = [];

  for (let c = 0; c < maxCols; c++) {
    const parts: string[] = [];
    for (const r of headerRows) {
      const cell = matrix[r]?.[c];
      if (cell != null && String(cell).trim() !== '') {
        parts.push(String(cell).trim());
      }
    }
    if (!parts.length) {
      combined[c] = '';
      continue;
    }
    const lastNorm = normalizeHeader(parts[parts.length - 1]);
    const fixedLast = mapFixedKey(parts[parts.length - 1]);
    if (
      parts.length >= 2 &&
      (SUBHEADER_KEYS.has(lastNorm) ||
        fixedLast === 'lat' ||
        fixedLast === 'lng' ||
        lastNorm === 'long')
    ) {
      combined[c] = parts[parts.length - 1]!;
    } else if (parts.length >= 2 && normalizeHeader(parts[0]!).includes('coordenad')) {
      combined[c] = parts[parts.length - 1]!;
    } else {
      combined[c] = parts.join(' ');
    }
  }

  return combined;
}
