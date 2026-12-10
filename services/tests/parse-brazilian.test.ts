import assert from 'node:assert';
import {
  parseNumber,
  parseCoordinate,
  parseDateValue,
  deriveRioFromPonto,
  resolveSheetLayout,
  mapHeaders,
} from '../src/etl/normalize.js';
import { parseSpreadsheetBuffer } from '../src/etl/parseSpreadsheet.js';
import xlsx from 'xlsx';

assert.strictEqual(parseNumber('81,3'), 81.3);
assert.strictEqual(parseNumber('5,8 X 10^2'), 580);
assert.strictEqual(parseNumber('1,0 X 10^3'), 1000);
assert.strictEqual(parseNumber('1,7 X 10^5'), 170000);

assert.ok(Math.abs(parseCoordinate('14,64847S')! + 14.64847) < 0.0001);
assert.ok(Math.abs(parseCoordinate('39,34476W')! + 39.34476) < 0.0001);

assert.strictEqual(parseDateValue('2008'), '2008-01-01');
assert.strictEqual(parseDateValue(2009), '2009-01-01');

assert.strictEqual(deriveRioFromPonto('1ALM-200'), 'Rio ALM');

const matrix = [
  ['Pontos', 'Turbidez (NTU)', 'pH', 'Ano de coleta', 'Coordenadas', '', ''],
  ['', '', '', '', 'Lat', 'Long', ''],
  ['1ALM-200', '2,91', '6,74', '2008', '14,64847S', '39,34476W', ''],
  ['1COL-200', '1,5', '7,1', '2009', '14,65000S', '39,35000W', ''],
];
const layout = resolveSheetLayout(matrix);
assert.ok(layout.dataStartRow >= 1);
const colMap = mapHeaders(layout.headerCells);
assert.ok(colMap.some((c) => c?.type === 'fixed' && c.key === 'ponto'));
assert.ok(colMap.some((c) => c?.type === 'fixed' && c.key === 'lat'));

const wb = xlsx.utils.book_new();
const ws = xlsx.utils.aoa_to_sheet(matrix);
xlsx.utils.book_append_sheet(wb, ws, 'Dados');
const buf = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
const parsed = parseSpreadsheetBuffer(buf);
assert.ok(!('error' in parsed), 'error' in parsed ? parsed.error : '');
if (!('error' in parsed)) {
  assert.strictEqual(parsed.rows.length, 2);
  assert.strictEqual(parsed.rows[0]!.ponto, '1ALM-200');
  assert.strictEqual(parsed.rows[0]!.rio, 'Rio ALM');
  assert.ok(parsed.rows[0]!.lat! < 0);
}

console.log('parse-brazilian.test OK');
