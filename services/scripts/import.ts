import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import { importSpreadsheet } from '../src/etl/importSpreadsheet.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.join(__dirname, '..', '.env') });

const fileArg = process.argv.find((a) => a === '--file' || a === '-f');
const idx = fileArg ? process.argv.indexOf(fileArg) : -1;
const filePath = idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : null;
const sheetIdx = process.argv.find((a) => a === '--sheet')
  ? parseInt(process.argv[process.argv.indexOf('--sheet') + 1] || '0', 10)
  : 0;

if (!filePath) {
  console.error('Uso: npm run import -- --file <caminho.xlsx|csv> [--sheet 0]');
  process.exit(1);
}

const r = await importSpreadsheet(filePath, { sheetIndex: sheetIdx });
console.log(JSON.stringify(r, null, 2));
process.exit(r.success ? 0 : 1);

