import fs from 'node:fs';
import path from 'node:path';
import { parseSpreadsheetBuffer } from './parseSpreadsheet.js';
import { importParsedRows } from './importRows.js';

export async function importSpreadsheet(
  filePath: string,
  opts: { sheetIndex?: number } = {}
) {
  const abs = path.resolve(filePath);
  if (!fs.existsSync(abs)) {
    return { success: false as const, error: 'Arquivo não encontrado' };
  }
  const buffer = fs.readFileSync(abs);
  const parsed = parseSpreadsheetBuffer(buffer, { sheetIndex: opts.sheetIndex });
  if ('error' in parsed) {
    return { success: false as const, error: parsed.error };
  }
  const rejections = parsed.rejections;
  const stats = {
    linhasLidas: parsed.matrix.length - 1,
    linhasUteis: parsed.rows.length,
    rejeitadas: rejections.length,
    inseridoResultados: 0,
  };
  if (!parsed.rows.length) {
    return { success: true as const, stats, rejections, message: 'Nenhuma linha válida' };
  }
  const result = await importParsedRows(parsed.rows);
  return { ...result, stats: { ...stats, ...result.stats }, rejections: rejections.slice(0, 200) };
}
