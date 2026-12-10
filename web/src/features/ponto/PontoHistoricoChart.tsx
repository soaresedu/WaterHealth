import { Card, CardBody, CardHeader } from '@heroui/react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { formatNumberBr } from '../../lib/format';
import { ptBR } from '../../i18n/pt-BR';

const CORES = ['#1a5f7a', '#0d9488', '#d97706', '#dc2626'];

interface HistoricoData {
  series: Array<{
    chave: string;
    nome: string;
    unidade: string | null;
    pontos: Array<{ data: string; valor: number }>;
  }>;
}

export function PontoHistoricoChart({ data }: { data: HistoricoData }) {
  const chartData = mergeSeries(data.series);
  if (!chartData.length) {
    return (
      <Card>
        <CardBody>
          <p className="text-default-500">{ptBR.comum.semDados}</p>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">{ptBR.ponto.graficoHistorico}</h2>
      </CardHeader>
      <CardBody>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="data" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => formatNumberBr(Number(v ?? 0), 1)} />
            <Legend />
            {data.series.map((s, i) => (
              <Line
                key={s.chave}
                type="monotone"
                dataKey={s.chave}
                name={`${s.nome}${s.unidade ? ` (${s.unidade})` : ''}`}
                stroke={CORES[i % CORES.length]}
                dot={{ r: 4 }}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </CardBody>
    </Card>
  );
}

function mergeSeries(
  series: HistoricoData['series']
): Array<Record<string, string | number>> {
  const map = new Map<string, Record<string, string | number>>();
  for (const s of series) {
    for (const pt of s.pontos) {
      const row = map.get(pt.data) ?? { data: pt.data };
      row[s.chave] = pt.valor;
      map.set(pt.data, row);
    }
  }
  return [...map.values()].sort((a, b) => String(a.data).localeCompare(String(b.data)));
}
