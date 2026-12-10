import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Select, SelectItem } from '@heroui/react';
import { Droplets, FlaskConical, MapPin, ShieldCheck } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PointsMap } from '../../components/map/PointsMap';
import { obsCard, obsLabel } from '../../components/ui/surface';
import { formatDateBr, formatNumberBr } from '../../lib/format';
import {
  AVISO_CLASSE,
  LEITURA_NOTA,
  SIGNIFICADO_CATEGORIA,
  USO_CURTO,
  significadoParametro,
  type ClasseLeitura,
} from './leituraPublica';
import {
  CATEGORIA_COR,
  CATEGORIA_LABEL,
  textoVazio,
  useQualidadePublica,
  type CategoriaCetesb,
  type ColetaCalculada,
} from './qualidadePublica';
import {
  chavesMedidas,
  contarCategorias,
  contarClasses,
  dentroDaReferencia,
  foraDaReferencia,
  mediaMensal,
  periodoDisponivel,
  recortarColetas,
  saidasDaReferencia,
  ultimasPorPonto,
} from './agregados';

const ORDEM: CategoriaCetesb[] = ['otima', 'boa', 'regular', 'ruim', 'pessima'];
const PAGE = 6;

export function PublicDashboardPage() {
  const { data, isLoading, isError } = useQualidadePublica();
  const [rio, setRio] = useState('todos');
  const [de, setDe] = useState('');
  const [ate, setAte] = useState('');
  const [page, setPage] = useState(1);

  const aviso = textoVazio(isError, !isLoading && (data?.coletas.length ?? 0) === 0);

  const rios = useMemo(
    () => [...new Set((data?.coletas ?? []).map((c) => c.rio).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [data]
  );
  const periodo = useMemo(() => periodoDisponivel(data?.coletas ?? []), [data]);
  const periodoInvalido = Boolean(de && ate && de > ate);

  const coletas = useMemo(() => {
    if (!data || periodoInvalido) return [];
    return recortarColetas(data.coletas, rio, de, ate);
  }, [data, rio, de, ate, periodoInvalido]);

  const pontos = useMemo(() => ultimasPorPonto(coletas), [coletas]);
  const dist = useMemo(() => contarCategorias(coletas), [coletas]);
  const classes = useMemo(() => contarClasses(coletas), [coletas]);
  const serie = useMemo(() => mediaMensal(coletas), [coletas]);
  const referencia = useMemo(() => dentroDaReferencia(coletas), [coletas]);
  const saidas = useMemo(() => saidasDaReferencia(coletas).filter((s) => s.alertas > 0), [coletas]);
  const comNota = coletas.filter((c) => c.iqa != null).length;

  const distData = [
    ...ORDEM.map((k) => ({
      nome: CATEGORIA_LABEL[k],
      chave: k,
      total: dist[k],
      fill: CATEGORIA_COR[k],
    })),
    { nome: 'Sem nota', chave: 'semIndice', total: dist.semIndice, fill: '#94a3b8' },
  ].filter((d) => d.total > 0);

  const pageCount = Math.max(1, Math.ceil(pontos.length / PAGE));
  const safePage = Math.min(page, pageCount);
  const pagina = pontos.slice((safePage - 1) * PAGE, safePage * PAGE);

  const limpar = () => {
    setRio('todos');
    setDe('');
    setAte('');
    setPage(1);
  };

  if (isLoading) {
    return <p className={`${obsCard} px-5 py-8 text-sm text-slate-500`}>Calculando os índices das coletas…</p>;
  }
  if (aviso || !data) {
    return <p className={`${obsCard} px-5 py-8 text-sm text-slate-600`}>{aviso}</p>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className={obsLabel}>Coletas da base BH Leste</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-[1.7rem]">
            Observatório público da qualidade hídrica
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Cada coleta recebe uma nota de condição geral e uma leitura de classe. A nota diz se a água estava melhor
            ou pior naquele dia. A classe diz para que tipo de uso a resolução foi escrita. Nenhuma das duas autoriza
            beber ou nadar.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <RedeStat label="Pontos no recorte" value={String(pontos.length)} />
          <RedeStat label="Coletas com nota" value={String(comNota)} hint={coletas.length ? `de ${coletas.length}` : undefined} />
        </div>
      </div>

      <section className={`${obsCard} flex flex-col gap-3 p-3 sm:flex-row sm:flex-wrap sm:items-end`}>
        <Select
          label="Rio"
          size="sm"
          className="min-w-[200px] flex-1"
          selectedKeys={[rio]}
          onSelectionChange={(k) => {
            setRio(String([...k][0] ?? 'todos'));
            setPage(1);
          }}
          items={[{ key: 'todos', label: 'Todos os rios' }, ...rios.map((r) => ({ key: r, label: r }))]}
        >
          {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
        </Select>
        <label className="grid min-w-[160px] gap-1 text-xs text-slate-500">
          De
          <input
            type="date"
            value={de}
            min={periodo?.de}
            max={periodo?.ate}
            onChange={(e) => {
              setDe(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[#e4ebf3] bg-white px-3 text-sm text-slate-800"
          />
        </label>
        <label className="grid min-w-[160px] gap-1 text-xs text-slate-500">
          Até
          <input
            type="date"
            value={ate}
            min={periodo?.de}
            max={periodo?.ate}
            onChange={(e) => {
              setAte(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-[#e4ebf3] bg-white px-3 text-sm text-slate-800"
          />
        </label>
        <div className="flex flex-1 items-center justify-between gap-3 sm:justify-end">
          <p className="text-xs text-slate-500">
            {periodo ? `Coletas de ${formatDateBr(periodo.de)} a ${formatDateBr(periodo.ate)}` : 'Sem período nas coletas'}
          </p>
          <Button size="sm" variant="flat" className="rounded-full" onPress={limpar}>
            Limpar
          </Button>
        </div>
      </section>
      {periodoInvalido && (
        <p className="text-sm text-amber-700">A data inicial está depois da data final. Ajuste o período para ver as coletas.</p>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={MapPin} label="Pontos com coleta" value={String(pontos.length)} hint="Pontos que têm coleta neste recorte." />
        <Kpi
          icon={FlaskConical}
          label="Parâmetros medidos"
          value={String(chavesMedidas(coletas))}
          hint="Parâmetros distintos encontrados nas coletas."
        />
        <Kpi icon={Droplets} label="Coletas" value={String(coletas.length)} hint={`${comNota} com nota de 0 a 100.`} />
        <Kpi
          icon={ShieldCheck}
          label="Na referência da classe 2"
          value={referencia.percentual == null ? '—' : `${formatNumberBr(referencia.percentual, 1)}%`}
          hint={
            referencia.total === 0
              ? 'Não há medição de pH, turbidez, oxigênio, DBO ou coliformes neste recorte.'
              : `${referencia.dentro} de ${referencia.total} medições dentro do limite usado aqui só como referência de atenção.`
          }
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <article className={`${obsCard} p-5`}>
          <h2 className="text-base font-semibold text-slate-900">Distribuição da condição geral</h2>
          <p className="mt-1 text-xs text-slate-500">Ótima é a melhor condição. Péssima é a pior. Cada fatia é um grupo de coletas.</p>
          {distData.length === 0 ? (
            <p className="py-16 text-sm text-slate-500">Não há coletas neste recorte.</p>
          ) : (
            <div className="mt-2 grid items-center gap-2 md:grid-cols-[220px_1fr]">
              <div className="relative h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={distData} dataKey="total" nameKey="nome" innerRadius={62} outerRadius={84} paddingAngle={2} stroke="none">
                      {distData.map((d) => (
                        <Cell key={d.chave} fill={d.fill} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} coletas`, 'Total']} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-semibold text-slate-900">{formatNumberBr(coletas.length, 0)}</span>
                  <span className="text-[11px] text-slate-500">coletas</span>
                </div>
              </div>
              <ul className="space-y-2">
                {distData.map((d) => (
                  <li key={d.chave} className="flex items-start justify-between gap-3 text-sm">
                    <span className="flex min-w-0 gap-2">
                      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.fill }} />
                      <span className="min-w-0">
                        <span className="font-medium text-slate-800">{d.nome}</span>
                        {d.chave !== 'semIndice' && (
                          <span className="mt-0.5 block text-xs text-slate-500">
                            {SIGNIFICADO_CATEGORIA[d.chave as CategoriaCetesb]}
                          </span>
                        )}
                        {d.chave === 'semIndice' && (
                          <span className="mt-0.5 block text-xs text-slate-500">Faltou alguma medição da conta da nota.</span>
                        )}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-slate-600">
                      {formatNumberBr(d.total, 0)}
                      <span className="mt-0.5 block text-xs text-slate-400">
                        {coletas.length ? `${formatNumberBr((d.total / coletas.length) * 100, 1)}%` : ''}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>

        <article className={`${obsCard} p-5`}>
          <h2 className="text-base font-semibold text-slate-900">Evolução da nota média</h2>
          <p className="mt-1 text-xs text-slate-500">
            Cada ponto é a média das coletas daquele mês. A escala vai de 0 a 100. Quanto mais alto, melhor a condição geral.
          </p>
          {serie.length === 0 ? (
            <p className="py-16 text-sm text-slate-500">Nenhuma coleta deste recorte teve os parâmetros da nota.</p>
          ) : (
            <div className="mt-3 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={serie}>
                  <defs>
                    <linearGradient id="notaMedia" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1a8ea8" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#1a8ea8" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e8eef5" vertical={false} />
                  <XAxis dataKey="rotulo" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} width={32} />
                  <Tooltip
                    formatter={(value, _name, item) => {
                      const n = (item?.payload as { n?: number } | undefined)?.n;
                      return [`${formatNumberBr(Number(value), 1)} · ${n ?? 0} coletas`, 'Média'];
                    }}
                  />
                  <Area type="monotone" dataKey="media" stroke="#157a96" strokeWidth={2.4} fill="url(#notaMedia)" dot={{ r: 3, fill: '#157a96' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>
      </section>

      <DistribuicaoNotaClasse coletas={coletas.length} dist={dist} classes={classes} />

      <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <article className={`${obsCard} p-5`}>
          <h2 className="text-base font-semibold text-slate-900">Parâmetros que saem da referência</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Conta só pH, turbidez, oxigênio dissolvido, DBO e coliformes. “Fora” significa que a medição saiu do limite da
            classe 2, usado aqui como referência de atenção. Não é enquadramento oficial.
          </p>
          {saidas.length === 0 ? (
            <p className="py-10 text-sm text-slate-500">
              {coletas.length === 0
                ? 'Não há coletas neste recorte.'
                : 'Nenhuma dessas medições saiu da referência da classe 2 neste recorte.'}
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {saidas.map((s) => (
                <li key={s.chave}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800">{s.nome}</p>
                      <p className="text-xs text-slate-500">{significadoParametro(s.chave)}</p>
                    </div>
                    <p className="shrink-0 text-right text-sm font-medium text-slate-700">
                      {formatNumberBr(s.percentual, 1)}%
                      <span className="mt-0.5 block text-[11px] font-normal text-slate-400">
                        {s.alertas} de {s.total}
                      </span>
                    </p>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(4, Math.min(100, s.percentual))}%`,
                        background: s.percentual >= 50 ? '#c2410c' : s.percentual >= 20 ? '#d97706' : '#0f766e',
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className={`${obsCard} overflow-hidden`}>
          <div className="flex items-start justify-between gap-3 px-5 pt-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Onde estão os pontos</h2>
              <p className="mt-1 text-xs text-slate-500">A cor é a condição geral da última coleta de cada ponto neste recorte.</p>
            </div>
            <Link to="/mapa" className="shrink-0 text-sm font-medium text-[#1a5f7a]">
              Abrir mapa
            </Link>
          </div>
          <div className="mt-3 h-[340px]">
            <PointsMap pontos={pontos} className="h-full" />
          </div>
        </article>
      </section>

      <section className={`${obsCard} overflow-hidden`}>
        <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Pontos e última coleta</h2>
            <p className="mt-1 max-w-3xl text-xs text-slate-500">
              Uma linha por ponto, com a coleta mais recente do recorte. {AVISO_CLASSE}
            </p>
          </div>
          <Button size="sm" variant="flat" className="rounded-full" onPress={() => exportarPontos(pontos)}>
            Exportar CSV
          </Button>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead>
              <tr className="border-y border-[#eef2f6] text-[11px] uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3 font-semibold">Ponto</th>
                <th className="px-3 py-3 font-semibold">Rio</th>
                <th className="px-3 py-3 font-semibold">Última coleta</th>
                <th className="px-3 py-3 font-semibold">Nota</th>
                <th className="px-3 py-3 font-semibold">Fora da referência</th>
                <th className="px-3 py-3 font-semibold">Classe</th>
                <th className="px-5 py-3 font-semibold"> </th>
              </tr>
            </thead>
            <tbody>
              {pagina.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-slate-500">
                    Nenhum ponto neste recorte.
                  </td>
                </tr>
              )}
              {pagina.map((p) => {
                const fora = foraDaReferencia(p);
                return (
                  <tr key={p.pontoId} className="border-b border-[#f3f6fa] last:border-0">
                    <td className="px-5 py-3.5">
                      <Link to={`/pontos/${p.pontoId}`} className="font-medium text-slate-900 hover:text-[#1a5f7a]">
                        {p.identificador}
                      </Link>
                    </td>
                    <td className="px-3 py-3.5 text-slate-600">{p.rio || '—'}</td>
                    <td className="px-3 py-3.5 text-slate-600">{formatDateBr(p.data)}</td>
                    <td className="px-3 py-3.5">
                      <NotaChip coleta={p} />
                    </td>
                    <td className="max-w-[240px] px-3 py-3.5 text-xs text-slate-600">
                      {fora.length === 0 ? 'Nenhuma neste limite' : fora.join(', ')}
                    </td>
                    <td className="px-3 py-3.5">
                      <ClasseChip classe={p.conamaClasse} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link to={`/pontos/${p.pontoId}`} className="text-sm font-medium text-[#1a5f7a]">
                        Ver
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between gap-3 px-5 py-3 text-xs text-slate-500">
          <span>
            {pontos.length === 0
              ? 'Nenhum ponto'
              : `Mostrando ${(safePage - 1) * PAGE + 1}–${Math.min(safePage * PAGE, pontos.length)} de ${pontos.length}`}
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="flat" isDisabled={safePage <= 1} onPress={() => setPage(safePage - 1)}>
              Anterior
            </Button>
            <Button size="sm" variant="flat" isDisabled={safePage >= pageCount} onPress={() => setPage(safePage + 1)}>
              Próxima
            </Button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#d7e7f2] bg-[#f4f9fc] p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">Como ler a nota e a classe</h2>
        <p className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-600">{LEITURA_NOTA}</p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <ul className="space-y-2 text-sm text-slate-700">
            {ORDEM.map((k) => (
              <li key={k}>
                <span className="font-medium">{CATEGORIA_LABEL[k]}. </span>
                {SIGNIFICADO_CATEGORIA[k]}
              </li>
            ))}
          </ul>
          <ul className="space-y-2 text-sm text-slate-700">
            {(['1', '2', '3', '4', 'nenhuma'] as ClasseLeitura[]).map((classe) => (
              <li key={classe}>
                <span className="font-medium">{classe === 'nenhuma' ? 'Nenhuma classe' : `Classe ${classe}`}: </span>
                {USO_CURTO[classe]}
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-xs text-slate-500">{AVISO_CLASSE}</p>
      </section>
    </div>
  );
}

const ORDEM_CLASSE = ['1', '2', '3', '4', 'nenhuma'] as const;

const CLASSE_COR: Record<(typeof ORDEM_CLASSE)[number], string> = {
  '1': '#0f766e',
  '2': '#0369a1',
  '3': '#a16207',
  '4': '#9a3412',
  nenhuma: '#475569',
};

function DistribuicaoNotaClasse({
  coletas,
  dist,
  classes,
}: {
  coletas: number;
  dist: ReturnType<typeof contarCategorias>;
  classes: ReturnType<typeof contarClasses>;
}) {
  const categorias = [
    ...ORDEM.map((k) => ({ nome: CATEGORIA_LABEL[k], total: dist[k], fill: CATEGORIA_COR[k] })),
    ...(dist.semIndice > 0 ? [{ nome: 'Sem nota', total: dist.semIndice, fill: '#94a3b8' }] : []),
  ];
  const classeRows = [
    ...ORDEM_CLASSE.map((k) => ({
      nome: k === 'nenhuma' ? 'Nenhuma' : `Classe ${k}`,
      total: classes[k],
      fill: CLASSE_COR[k],
    })),
    ...(classes.semClasse > 0 ? [{ nome: 'Sem classe', total: classes.semClasse, fill: '#94a3b8' }] : []),
  ];
  const maximo = Math.max(1, ...categorias.map((d) => d.total), ...classeRows.map((d) => d.total));

  return (
    <section id="distribuicao-nota-classe" className={`${obsCard} p-5`}>
      <h2 className="text-base font-semibold text-slate-900">Categoria da nota e classe indicativa</h2>
      <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-500">
        As duas contagens usam as mesmas coletas deste recorte. A classe lê só os parâmetros medidos. Não é o
        enquadramento oficial do rio e não autoriza o uso da água.
      </p>
      {coletas === 0 ? (
        <p className="py-10 text-sm text-slate-500">Não há coletas neste recorte.</p>
      ) : (
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <GraficoContagem
            titulo="Categoria do IQA"
            texto="Ótima é a melhor condição. Péssima é a pior."
            dados={categorias}
            maximo={maximo}
            total={coletas}
          />
          <GraficoContagem
            titulo="Classe da Resolução CONAMA nº 357/2005"
            texto="A classe 1 é a mais protegida. Nenhuma significa que a coleta não coube nem na classe 4."
            dados={classeRows}
            maximo={maximo}
            total={coletas}
          />
        </div>
      )}
    </section>
  );
}

function rotuloContagem(n: number, total: number): string {
  const pct = total ? (n / total) * 100 : 0;
  const texto = pct.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return `${formatNumberBr(n, 0)} (${texto}%)`;
}

function GraficoContagem({
  titulo,
  texto,
  dados,
  maximo,
  total,
}: {
  titulo: string;
  texto: string;
  dados: { nome: string; total: number; fill: string }[];
  maximo: number;
  total: number;
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-900">{titulo}</h3>
      <p className="mt-1 text-xs text-slate-500">{texto}</p>
      <div className="mt-2 h-60">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dados} layout="vertical" margin={{ top: 4, right: 112, left: 4, bottom: 0 }}>
            <CartesianGrid stroke="#e8eef5" horizontal={false} />
            <XAxis type="number" domain={[0, maximo]} hide />
            <YAxis
              type="category"
              dataKey="nome"
              width={76}
              tick={{ fontSize: 12, fill: '#334155' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip formatter={(value) => [rotuloContagem(Number(value), total), 'Total']} />
            <Bar dataKey="total" radius={[0, 6, 6, 0]} isAnimationActive={false} barSize={16}>
              {dados.map((d) => (
                <Cell key={d.nome} fill={d.fill} />
              ))}
              <LabelList
                dataKey="total"
                position="right"
                formatter={(value) => rotuloContagem(Number(value), total)}
                style={{ fill: '#475569', fontSize: 12 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function RedeStat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className={`${obsCard} min-w-[140px] px-4 py-3`}>
      <p className={obsLabel}>{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
        {value}
        {hint && <span className="ml-1 text-sm font-normal text-slate-400">{hint}</span>}
      </p>
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof MapPin;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <article className={`${obsCard} p-4`}>
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e7f4f8] text-[#1a5f7a]">
          <Icon className="h-4 w-4" />
        </span>
        <p className={obsLabel}>{label}</p>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">{hint}</p>
    </article>
  );
}

function NotaChip({ coleta }: { coleta: ColetaCalculada }) {
  if (coleta.iqa == null || !coleta.categoria) {
    return <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500">Sem nota</span>;
  }
  const cor = CATEGORIA_COR[coleta.categoria];
  return (
    <span className="inline-flex flex-col items-start">
      <span className="rounded-full px-2.5 py-1 text-xs font-medium" style={{ color: cor, background: `${cor}1a` }}>
        {formatNumberBr(coleta.iqa, 1)} · {CATEGORIA_LABEL[coleta.categoria]}
      </span>
    </span>
  );
}

function ClasseChip({ classe }: { classe: ClasseLeitura | null }) {
  if (!classe) return <span className="text-xs text-slate-400">Sem classe</span>;
  return (
    <span className="block max-w-[220px]">
      <span className="text-sm font-medium text-slate-800">{classe === 'nenhuma' ? 'Nenhuma' : `Classe ${classe}`}</span>
      <span className="mt-0.5 block text-[11px] leading-snug text-slate-500">{USO_CURTO[classe]}</span>
    </span>
  );
}

function exportarPontos(pontos: ColetaCalculada[]) {
  const linhas = ['ponto,rio,data,nota,condicao,classe,uso,fora_da_referencia'];
  for (const p of pontos) {
    const fora = foraDaReferencia(p).join('; ');
    linhas.push(
      [
        csv(p.identificador),
        csv(p.rio),
        csv(p.data),
        p.iqa ?? '',
        csv(p.categoria ?? ''),
        csv(p.conamaClasse ?? ''),
        csv(p.conamaClasse ? USO_CURTO[p.conamaClasse] : ''),
        csv(fora),
      ].join(',')
    );
  }
  const blob = new Blob([linhas.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'hydrometric-pontos.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function csv(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}
