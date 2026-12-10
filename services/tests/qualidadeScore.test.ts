import assert from 'node:assert';
import { calcularIqaCetesb, qiPh, qiColiformes } from '../src/lib/cetesbIqa.js';
import { indicativoConama } from '../src/lib/conamaClasse.js';
import { avaliarColeta } from '../src/lib/qualidadeScore.js';

const completa = [
  { chave: 'ph', nome: 'pH', unidade: null, valor: 7.2 },
  { chave: 'turbidez', nome: 'Turbidez', unidade: 'NTU', valor: 5 },
  { chave: 'od', nome: 'OD', unidade: 'mg/L', valor: 7.1 },
  { chave: 'temperatura', nome: 'Temperatura', unidade: '°C', valor: 26 },
  { chave: 'dbo', nome: 'DBO', unidade: 'mg/L', valor: 2 },
  { chave: 'coliformes', nome: 'Coliformes', unidade: 'UFC/100mL', valor: 200 },
  { chave: 'n_total', nome: 'N', unidade: 'mg/L', valor: 1.2 },
  { chave: 'p_total', nome: 'P', unidade: 'mg/L', valor: 0.05 },
  { chave: 'solidos_totais', nome: 'Sólidos', unidade: 'mg/L', valor: 120 },
];

assert.ok(qiPh(7) > 85 && qiPh(7) < 100);
assert.strictEqual(qiColiformes(200_000), 3);

const iqa = calcularIqaCetesb(completa);
assert.ok(iqa.iqa != null && iqa.iqa > 0 && iqa.iqa <= 100);
assert.deepStrictEqual(iqa.parametrosAusentes, []);
assert.strictEqual(iqa.temperaturaOmitida, true);
assert.ok(iqa.categoria);

const semOxigenio = completa.filter((i) => i.chave !== 'od');
assert.strictEqual(calcularIqaCetesb(semOxigenio).iqa, null);

const comAlias = completa.map((i) =>
  i.chave === 'temperatura' ? { ...i, chave: 'temperatura_c' } : i
);
assert.strictEqual(calcularIqaCetesb(comAlias).iqa, iqa.iqa);

const classe1 = indicativoConama(completa);
assert.strictEqual(classe1.classe, '1');

const ruim = indicativoConama([
  { chave: 'ph', valor: 7 },
  { chave: 'od', valor: 1 },
  { chave: 'turbidez', valor: 10 },
  { chave: 'dbo', valor: 2 },
  { chave: 'coliformes', valor: 10 },
]);
assert.strictEqual(ruim.classe, 'nenhuma');

const avaliacao = avaliarColeta(completa);
assert.strictEqual(avaliacao.conama.classe, '1');
assert.ok(avaliacao.iqa != null);

console.log('qualidadeScore.test OK', iqa.iqa, iqa.categoriaLabel);
