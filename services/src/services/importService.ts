import { parseSpreadsheetBuffer, validateStructure } from '../etl/parseSpreadsheet.js';
import { importParsedRows } from '../etl/importRows.js';

export function validateBuffer(buffer: Buffer) {
  const parsed = parseSpreadsheetBuffer(buffer, { maxPreview: 240 });
  const result = validateStructure(parsed);
  if ('error' in parsed) {
    return { ...result, error: parsed.error };
  }
  return result;
}

export async function importBuffer(buffer: Buffer) {
  const parsed = parseSpreadsheetBuffer(buffer);
  if ('error' in parsed) {
    return { success: false as const, error: parsed.error };
  }
  const validation = validateStructure(parsed);
  if (!validation.passed) {
    return { success: false as const, error: 'Validação falhou', validation };
  }
  return importParsedRows(parsed.rows);
}
