import { useMemo, useState } from 'react';
import { Button, Select, SelectItem } from '@heroui/react';
import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { obsCard, obsLabel } from '../../components/ui/surface';
import { significadoParametro } from '../public/leituraPublica';
import {
  CATEGORIA_COR,
  CATEGORIA_LABEL,
  textoVazio,
  useQualidadePublica,
  type CategoriaCetesb,
} from '../public/qualidadePublica';

const COLORS = ['#157a96', '#0369a1', '#b45309', '#15803d', '#7c3aed', '#be123c'];
const ORDEM = Object.keys(CATEGORIA_LABEL) as CategoriaCetesb[];

export function AnalysesPage() {
  const { data, isLoading, isError } = useQualidadePublica();
  const pontos = data?.pontos ?? [];
  const [chave, setChave] = useState('ph');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const parametros = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const c of data?.coletas ?? []) {
      for (const p of c.parametros) mapa.set(p.chave, p.nome);
    }
    return [...mapa.entries()].map(([id, nome]) => ({ id, nome }));
  }, [data]);

  const escolhidos = selected.size ? selected : new Set(pontos.slice(0, 3).map((p) => String(p.pontoId)));

  const serie = useMemo(() => {
    const porData = new Map<string, Record<string, string | number>>();
    for (const c of data?.coletas ?? []) {
      if (!escolhidos.has(String(c.pontoId))) continue;
      const medido = c.parametros.find((p) => p.chave === chave);
      if (!medido) continue;
      const row = porData.get(c.data) ?? { data: c.data };
      row[c.identificador] = medido.valor;
      porData.set(c.data, row);
    }
    return [...porData.values()].sort((a, b) => String(a.data).localeCompare(String(b.data)));
  }, [data, escolhidos, chave]);

  const nomes = pontos.filter((p) => escolhidos.has(String(p.pontoId))).map((p) => p.identificador);
  const comparacao = (data?.pontos ?? [])
    .filter((p) => escolhidos.has(String(p.pontoId)) && p.iqa != null)
    .map((p) => ({ nome: p.identificador, iqa: p.iqa }));

  const dist = { otima: 0, boa: 0, regular: 0, ruim: 0, pessima: 0 };
  for (const c of data?.coletas ?? []) {
    if (!escolhidos.has(String(c.pontoId)) || !c.categoria) continue;
    dist[c.categoria] += 1;
  }
  const distData = ORDEM.map((k) => ({ nome: CATEGORIA_LABEL[k], total: dist[k], fill: CATEGORIA_COR[k] }));

  const aviso = textoVazio(isError, !isLoading && (data?.coletas.length ?? 0) === 0);
  if (isLoading) return <p className={`${obsCard} px-5 py-8 text-sm text-slate-500`}>Calculando os índices das coletas…</p>;
  if (aviso || !data) return <p className={`${obsCard} px-5 py-8 text-sm text-slate-600`}>{aviso}</p>;

  const chaveAtual = parametros.some((p) => p.id === chave) ? chave : parametros[0]?.id ?? '';

  const exportCsv = () => {
    const linhas = ['ponto,data,iqa,categoria,conama,parametro,valor,unidade,nota'];
    for (const c of data.coletas) {
      if (!escolhidos.has(String(c.pontoId))) continue;
      for (const p of c.parametros) {
        if (p.chave !== chaveAtual) continue;
        linhas.push(
          [c.identificador, c.data, c.iqa ?? '', c.categoria ?? '', c.conamaClasse ?? '', p.chave, p.valor, p.unidade ?? '', p.nota ?? ''].join(',')
        );
      }
    }
    const blob = new Blob([linhas.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'analise-hydrometric.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className={obsLabel}>Comparação entre pontos</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">Análises</h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Aqui dá para comparar a mesma medição entre pontos e ver a nota da última coleta. Onde a medição não existe,
            o ponto não entra no gráfico.
          </p>
        </div>
        <Button color="primary" className="rounded-full" startContent={<Download className="h-4 w-4" />} onPress={exportCsv}>
          Exportar CSV
        </Button>
      </div>

      <section className={`${obsCard} grid gap-3 p-3 md:grid-cols-2`}>
        <Select
          label="Parâmetro"
          size="sm"
          selectedKeys={chaveAtual ? [chaveAtual] : []}
          onSelectionChange={(k) => setChave(String([...k][0] ?? chaveAtual))}
          items={parametros}
        >
          {(item) => <SelectItem key={item.id}>{item.nome}</SelectItem>}
        </Select>
        <Select
          label="Pontos"
          size="sm"
          selectionMode="multiple"
          selectedKeys={escolhidos}
          onSelectionChange={(k) => setSelected(new Set([...k].map(String)))}
          items={pontos.map((p) => ({ id: String(p.pontoId), nome: p.identificador }))}
        >
          {(item) => <SelectItem key={item.id}>{item.nome}</SelectItem>}
        </Select>
      </section>

      {nomes.length === 0 ? (
        <p className={`${obsCard} px-5 py-8 text-sm text-slate-600`}>Selecione ao menos um ponto de coleta.</p>
      ) : (
        <div className="grid gap-4">
          <article className={`${obsCard} p-5`}>
            <h2 className="text-base font-semibold text-slate-900">Como essa medição mudou</h2>
            <p className="mb-3 text-sm text-slate-500">{significadoParametro(chaveAtual)}</p>
            {serie.length === 0 ? (
              <p className="text-sm text-slate-500">Nenhuma coleta selecionada mediu esse parâmetro.</p>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={serie}>
                    <CartesianGrid stroke="#e8eef5" vertical={false} />
                    <XAxis dataKey="data" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={40} />
                    <Tooltip />
                    <Legend />
                    {nomes.map((nome, i) => (
                      <Line
                        key={nome}
                        type="monotone"
                        dataKey={nome}
                        stroke={COLORS[i % COLORS.length]}
                        dot={false}
                        strokeWidth={2}
                        connectNulls={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </article>
          <div className="grid gap-4 lg:grid-cols-2">
            <article className={`${obsCard} p-5`}>
              <h2 className="text-base font-semibold text-slate-900">Nota da última coleta</h2>
              <p className="mb-3 text-xs text-slate-500">De 0 a 100. Quanto maior, melhor a condição geral.</p>
              {comparacao.length === 0 ? (
                <p className="text-sm text-slate-500">Nenhum ponto selecionado teve nota na última coleta.</p>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparacao}>
                      <CartesianGrid stroke="#e8eef5" vertical={false} />
                      <XAxis dataKey="nome" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={32} />
                      <Tooltip />
                      <Bar dataKey="iqa" fill="#157a96" radius={[8, 8, 0, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>
            <article className={`${obsCard} p-5`}>
              <h2 className="text-base font-semibold text-slate-900">Coletas em cada condição</h2>
              <p className="mb-3 text-xs text-slate-500">Ótima é a melhor. Péssima é a pior.</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distData}>
                    <CartesianGrid stroke="#e8eef5" vertical={false} />
                    <XAxis dataKey="nome" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={32} />
                    <Tooltip />
                    <Bar dataKey="total" radius={[8, 8, 0, 0]} isAnimationActive={false}>
                      {distData.map((d) => (
                        <Cell key={d.nome} fill={d.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>
          </div>
        </div>
      )}
    </div>
  );
}
