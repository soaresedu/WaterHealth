import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Card,
  CardBody,
  CardHeader,
  Chip,
  Button,
  Tabs,
  Tab,
  Skeleton,
} from '@heroui/react';
import { ArrowLeft } from 'lucide-react';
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
import { apiFetch } from '../../lib/api';
import { formatNumberBr } from '../../lib/format';
import { CLASSIFICACAO_LABEL, type QualityClass } from '../../lib/quality';
import { ptBR } from '../../i18n/pt-BR';
import type { LocalDetail } from '../../types/home';
import { QueryState } from '../../components/common/QueryState';
import { ColetaTimeline } from './ColetaTimeline';

const CORES = ['#1a5f7a', '#0d9488', '#d97706', '#dc2626'];

export function LocalDetailPage() {
  const { coordKey } = useParams();
  const [searchParams] = useSearchParams();
  const key = coordKey ? decodeURIComponent(coordKey) : '';
  const pontoFiltro = searchParams.get('ponto');
  const pontoFiltroId = pontoFiltro ? Number(pontoFiltro) : null;

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['local', key],
    queryFn: () => apiFetch<LocalDetail>(`/api/locais/${encodeURIComponent(key)}`),
    enabled: !!key,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64 rounded-lg" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (isError) return <QueryState error={error} />;
  if (!data) return <QueryState empty emptyMessage={ptBR.comum.semDados} />;

  const chartData = mergeSeriesForChart(data.serieHistorica);
  const pontoDestaque = pontoFiltroId
    ? data.pontos.find((p) => p.id === pontoFiltroId)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <Button as={Link} to="/" isIconOnly variant="bordered" aria-label={ptBR.comum.voltar}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <p className="text-xs text-default-500">{ptBR.local.titulo}</p>
          <h1 className="text-xl font-bold">
            {pontoDestaque
              ? `${pontoDestaque.identificador} (${pontoDestaque.rioNome})`
              : data.pontos.map((p) => p.identificador).join(' · ')}
          </h1>
          <p className="mt-1 text-sm text-default-600">{data.resumoCurto}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Chip color="primary" variant="flat">
              {CLASSIFICACAO_LABEL[data.classificacao as QualityClass] ?? data.classificacaoLabel}
            </Chip>
            <Chip variant="bordered">Nota {formatNumberBr(data.notaGeral, 1)}</Chip>
            <Chip variant="flat">
              {data.nColetas} coletas · {data.nPontos} ponto(s)
            </Chip>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {data.indicadoresDestaque.map((ind) => (
          <Card key={ind.chave} shadow="sm">
            <CardBody className="gap-1">
              <p className="text-xs text-default-500">{ind.nome}</p>
              <p className="text-lg font-bold text-primary">
                {formatNumberBr(ind.valor, ind.chave === 'ph' ? 1 : 0)}
                {ind.unidade ? ` ${ind.unidade}` : ''}
              </p>
              <Chip size="sm" color={ind.status === 'Alerta' ? 'danger' : 'success'} variant="flat">
                {ind.status === 'Alerta' ? ptBR.comum.alerta : ptBR.comum.normal}
              </Chip>
            </CardBody>
          </Card>
        ))}
      </div>

      <Tabs aria-label={ptBR.local.abas} defaultSelectedKey="coletas">
        <Tab key="coletas" title={ptBR.coleta.abaColetas}>
          <Card className="mt-4">
            <CardHeader>
              <p className="font-semibold">{ptBR.home.timelineColetas}</p>
            </CardHeader>
            <CardBody>
              <ColetaTimeline
                coletas={data.coletas}
                filtroPontoId={Number.isFinite(pontoFiltroId) ? pontoFiltroId : null}
              />
            </CardBody>
          </Card>
        </Tab>
        <Tab key="graficos" title={ptBR.local.abaHistorico}>
          <Card className="mt-4">
            <CardHeader>
              <p className="font-semibold">{ptBR.local.graficosEvolucao}</p>
            </CardHeader>
            <CardBody>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="data" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    {data.serieHistorica.map((s, i) => (
                      <Line
                        key={s.chave}
                        type="monotone"
                        dataKey={s.chave}
                        name={s.nome}
                        stroke={CORES[i % CORES.length]}
                        dot={{ r: 3 }}
                        connectNulls
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <QueryState empty emptyMessage={ptBR.ponto.semColetas} />
              )}
            </CardBody>
          </Card>
        </Tab>
        <Tab key="pontos" title={ptBR.local.abaPontos}>
          <Card className="mt-4">
            <CardBody className="gap-3">
              {data.pontos.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-lg border border-default-200 p-4"
                >
                  <div>
                    <p className="font-semibold">{p.identificador}</p>
                    <p className="text-sm text-default-500">{p.rioNome}</p>
                  </div>
                  <Button
                    as={Link}
                    to={`/locais/${encodeURIComponent(data.coordKey)}?ponto=${p.id}`}
                    color="primary"
                    variant="flat"
                    size="sm"
                  >
                    {ptBR.coleta.verColetasPonto}
                  </Button>
                </div>
              ))}
            </CardBody>
          </Card>
        </Tab>
      </Tabs>
    </div>
  );
}

function mergeSeriesForChart(
  series: LocalDetail['serieHistorica']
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

/** Redireciona /pontos/:id para o local correspondente. */
export function PontoRedirectPage() {
  const { id } = useParams();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['ponto-redirect', id],
    queryFn: () =>
      apiFetch<{ local: { coordKey: string | null } }>(`/api/pontos/${id}/overview`),
    enabled: !!id,
    retry: false,
  });

  if (isLoading) return <QueryState loading />;
  if (isError) return <QueryState error={error} />;

  if (data?.local?.coordKey) {
    return (
      <Navigate
        to={`/locais/${encodeURIComponent(data.local.coordKey)}?ponto=${id}`}
        replace
      />
    );
  }

  return (
    <QueryState
      empty
      emptyMessage={ptBR.ponto.semCoordenadas}
    />
  );
}
