import xlsx from 'xlsx';
import {
  mapHeaders,
  parseDateValue,
  parseNumber,
  parseCoordinate,
  deriveRioFromPonto,
  resolveSheetLayout,
} from './normalize.js';

export type ParsedImportRow = {
  rio: string;
  ponto: string;
  data: string;
  lat: number | null;
  lng: number | null;
  medidas: Array<{ chave: string; nome: string; valor: number }>;
  row: number;
  preview?: Record<string, string | number | null>;
};

export type ParseResult = {
  matrix: unknown[][];
  rows: ParsedImportRow[];
  rejections: Array<{ row: number; reason: string }>;
  colMap: ReturnType<typeof mapHeaders>;
  layout: { dataStartRow: number; headerCells: string[] };
};

function readWorkbook(buffer: Buffer, sheetIndex = 0) {
  const wb = xlsx.read(buffer, { type: 'buffer', cellDates: true, raw: false });
  const sheet = wb.SheetNames[sheetIndex];
  if (!sheet) return null;
  const ws = wb.Sheets[sheet];
  if (!ws) return null;
  const matrix = xlsx.utils.sheet_to_json(ws, {
    header: 1,
    defval: null,
    raw: false,
  }) as unknown[][];
  return matrix;
}

export function parseSpreadsheetBuffer(
  buffer: Buffer,
  opts: { sheetIndex?: number; maxPreview?: number } = {}
): ParseResult | { error: string } {
  const matrix = readWorkbook(buffer, opts.sheetIndex ?? 0);
  if (!matrix?.length) return { error: 'Planilha vazia ou inválida' };

  const layout = resolveSheetLayout(matrix);
  const colMap = mapHeaders(layout.headerCells);
  const colCount = colMap.length;
  const rows: ParsedImportRow[] = [];
  const rejections: Array<{ row: number; reason: string }> = [];
  const maxPreview = opts.maxPreview ?? 5;

  const hasPontoCol = colMap.some((c) => c?.type === 'fixed' && c.key === 'ponto');
  if (!hasPontoCol) {
    return {
      error:
        'Cabeçalho não reconhecido. Esperado coluna "Pontos" (ou ponto/estação) e "Ano de coleta".',
    };
  }

  for (let r = layout.dataStartRow; r < matrix.length; r++) {
    const line = matrix[r] || [];
    if (!line.some((c) => c != null && c !== '')) continue;

    const fixed: Record<string, unknown> = {};
    const medidas: ParsedImportRow['medidas'] = [];

    for (let c = 0; c < colCount; c++) {
      const cell = line[c];
      const cm = colMap[c];
      if (!cm) continue;
      if (cm.type === 'fixed') {
        fixed[cm.key] = cell;
      } else {
        const n = parseNumber(cell);
        if (n == null) continue;
        medidas.push({ chave: cm.chave, nome: cm.nome, valor: n });
      }
    }

    let rioNombre = String(fixed.rio ?? '').trim();
    const pontoId = String(fixed.ponto ?? '').trim();
    const data = parseDateValue(fixed.data);
    const lat =
      fixed.lat != null && fixed.lat !== ''
        ? parseCoordinate(fixed.lat)
        : null;
    const lng =
      fixed.lng != null && fixed.lng !== ''
        ? parseCoordinate(fixed.lng)
        : null;

    if (!pontoId) {
      rejections.push({ row: r + 1, reason: 'ponto vazio' });
      continue;
    }
    if (!rioNombre) rioNombre = deriveRioFromPonto(pontoId);
    if (!data) {
      rejections.push({ row: r + 1, reason: 'data/ano de coleta inválido' });
      continue;
    }
    if (!medidas.length) {
      rejections.push({ row: r + 1, reason: 'sem medidas numéricas' });
      continue;
    }

    const preview: Record<string, string | number | null> = {
      rio: rioNombre,
      ponto: pontoId,
      lat,
      lng,
      data,
    };
    for (const m of medidas) preview[m.chave] = m.valor;

    const row: ParsedImportRow = {
      rio: rioNombre,
      ponto: pontoId,
      data,
      lat,
      lng,
      medidas,
      row: r + 1,
    };
    if (rows.length < maxPreview) row.preview = preview;
    rows.push(row);
  }

  return { matrix, rows, rejections, colMap, layout };
}

export function validateStructure(parse: ParseResult | { error: string }) {
  if ('error' in parse) {
    return {
      passed: false,
      checks: [
        { id: 'file', label: 'Arquivo legível', ok: false },
        { id: 'columns', label: 'Colunas obrigatórias (Pontos + Ano)', ok: false },
        { id: 'dates', label: 'Ano/data de coleta válidos', ok: false },
        { id: 'coords', label: 'Coordenadas Lat/Long identificadas', ok: false },
        { id: 'rows', label: 'Linhas com dados válidos', ok: false },
      ],
      previewRows: [] as Record<string, unknown>[],
      totalRows: 0,
      error: parse.error,
    };
  }

  const hasPonto = parse.colMap.some((c) => c?.type === 'fixed' && c.key === 'ponto');
  const hasData = parse.colMap.some((c) => c?.type === 'fixed' && c.key === 'data');
  const hasCoords = parse.colMap.some(
    (c) => c && c.type === 'fixed' && (c.key === 'lat' || c.key === 'lng')
  );
  const datesOk = parse.rejections.filter((r) => r.reason.includes('data')).length === 0;
  const hasValidRows = parse.rows.length > 0;

  const checks = [
    { id: 'columns', label: 'Colunas obrigatórias (Pontos + Ano)', ok: hasPonto && hasData },
    { id: 'dates', label: 'Ano/data de coleta válidos', ok: hasData && datesOk },
    {
      id: 'coords',
      label: 'Coordenadas Lat/Long identificadas',
      ok: hasCoords,
    },
    {
      id: 'rows',
      label: 'Linhas com dados válidos',
      ok: hasValidRows,
    },
  ];
  const passed = checks.filter((c) => c.id !== 'coords').every((c) => c.ok);

  const previewRows = parse.rows.slice(0, 5).map((r) => {
    const o: Record<string, unknown> = {
      rio: r.rio,
      ponto: r.ponto,
      lat: r.lat,
      lng: r.lng,
      data: r.data,
    };
    for (const m of r.medidas) o[m.chave] = m.valor;
    return o;
  });

  return {
    passed,
    checks,
    previewRows,
    totalRows: Math.max(0, parse.matrix.length - parse.layout.dataStartRow),
    parse,
  };
}
