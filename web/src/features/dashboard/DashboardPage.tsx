import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { MapPin, Droplets, AlertTriangle, ArrowRight } from 'lucide-react';
import {
  Card,
  CardBody,
  Button,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  Skeleton,
  Alert,
  Select,
  SelectItem,
} from '@heroui/react';
import { apiFetch } from '../../lib/api';
import { CLASSIFICACAO_LABEL, type QualityClass } from '../../lib/quality';
import { formatNumberBr } from '../../lib/format';
import { ptBR } from '../../i18n/pt-BR';
import { QueryState } from '../../components/common/QueryState';
import type { HomeData } from '../../types/home';

interface Rio {
  id: number;
  nome: string;
  slug: string;
}

interface Overview {
  totalPontos: number;
  pontosComColeta: number;
  mediasGlobais: Array<{
    chave: string;
    nome: string;
    unidade: string | null;
    media: number | null;
  }>;
  alertasCriticos: number;
  rankingPontos: Array<{
    pontoId: number;
    identificador: string;
    rioNome: string;
    coordKey: string | null;
    classificacao: QualityClass;
    classificacaoLabel: string;
    notaGeral: number;
  }>;
  filtros?: { rioId: string | null };
}

const BAR_COLORS = ['#1a5f7a', '#0d9488', '#64748b', '#d97706', '#dc2626'];

const ALL_RIOS = '';

export function DashboardPage() {
  const [rioId, setRioId] = useState<string>(ALL_RIOS);

  const { data: riosPayload, isLoading: loadingRios, isError: riosError, error: riosFetchError } = useQuery({
    queryKey: ['dashboard-rios'],
    queryFn: () => apiFetch<Rio[]>('/api/dashboard/rios'),
    staleTime: 120_000,
  });

  const rios = riosPayload ?? [];

  useEffect(() => {
    if (rioId === ALL_RIOS && rios.length > 0) {
      setRioId(String(rios[0].id));
    }
  }, [rios, rioId]);

  const rioSelecionado = rios.find((r) => String(r.id) === rioId);

  const overviewUrl =
    rioId && rioId !== ALL_RIOS
      ? `/api/dashboard/overview?rioId=${encodeURIComponent(rioId)}`
      : '/api/dashboard/overview';

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['dashboard', rioId],
    queryFn: () => apiFetch<Overview>(overviewUrl),
    enabled: !loadingRios && (rioId !== ALL_RIOS || rios.length === 0),
    refetchInterval: 60_000,
  });

  const { data: home } = useQuery({
    queryKey: ['home'],
    queryFn: () => apiFetch<HomeData>('/api/home'),
    staleTime: 60_000,
  });

  if (loadingRios || (isLoading && rioId !== ALL_RIOS)) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48 rounded-lg" />
        <Skeleton className="h-10 w-64 rounded-lg" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (isError) return <QueryState error={error} />;

  if (riosError) return <QueryState error={riosFetchError} />;

  if (!rios.length) {
    return (
      <QueryState
        empty
        emptyMessage="Nenhum rio cadastrado. Importe dados para exibir análises por bacia."
      />
    );
  }

  const phMedia = data?.mediasGlobais.find((m) => m.chave === 'ph')?.media ?? null;
  const barMedias =
    data?.mediasGlobais.slice(0, 8).map((m, i) => ({
      nome: m.nome.length > 14 ? m.chave : m.nome,
      media: m.media ?? 0,
      unidade: m.unidade,
      fill: BAR_COLORS[i % BAR_COLORS.length],
    })) ?? [];

  const rankingPontos = data?.rankingPontos ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{ptBR.dashboard.titulo}</h1>
          <p className="text-sm text-default-500">{ptBR.dashboard.subtituloNovo}</p>
        </div>
        <Button as={Link} to="/" color="primary" startContent={<MapPin className="h-4 w-4" />}>
          {ptBR.dashboard.irMapa}
        </Button>
      </div>

      <Alert color="primary" variant="flat" title={ptBR.dashboard.dicaMapa}>
        {ptBR.dashboard.dicaMapaDesc}
      </Alert>

      <div className="flex flex-wrap items-end gap-4">
        <Select
          label={ptBR.dashboard.filtrarRio}
          selectedKeys={rioId ? [rioId] : []}
          onSelectionChange={(keys) => {
            const k = [...keys][0];
            if (k != null) setRioId(String(k));
          }}
          className="max-w-xs"
          variant="bordered"
        >
          {rios.map((r) => (
            <SelectItem key={String(r.id)} textValue={r.nome}>
              {r.nome}
            </SelectItem>
          ))}
        </Select>
        {rioSelecionado && (
          <p className="pb-2 text-sm text-default-500">
            {rankingPontos.length} {ptBR.dashboard.pontosNoRio}
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <KpiCard
          icon={<MapPin className="h-5 w-5 text-primary" />}
          label={ptBR.home.kpiLocais}
          value={String(home?.kpis.totalLocais ?? '—')}
        />
        <KpiCard
          icon={<Droplets className="h-5 w-5 text-primary" />}
          label={ptBR.home.kpiColetas}
          value={String(data?.pontosComColeta ?? home?.kpis.totalColetas ?? 0)}
        />
        <KpiCard
          icon={<AlertTriangle className="h-5 w-5 text-danger" />}
          label={ptBR.home.kpiAlertas}
          value={String(data?.alertasCriticos ?? 0)}
        />
        <KpiCard
          icon={<ArrowRight className="h-5 w-5 text-primary" />}
          label={ptBR.home.kpiRede}
          value={
            home?.kpis.classificacaoRedeLabel ??
            CLASSIFICACAO_LABEL[home?.kpis.classificacaoRede as QualityClass] ??
            '—'
          }
        />
      </div>

      <Card>
        <CardBody>
          <h2 className="mb-4 font-semibold">
            {rioSelecionado
              ? `${ptBR.dashboard.mediasPorRio}: ${rioSelecionado.nome}`
              : ptBR.dashboard.mediasIndicadores}
          </h2>
          {barMedias.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barMedias} layout="vertical" margin={{ left: 80 }}>
                <XAxis type="number" />
                <YAxis type="category" dataKey="nome" width={76} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v, _n, item) => {
                    const payload = item?.payload as { unidade?: string | null };
                    const u = payload?.unidade ? ` ${payload.unidade}` : '';
                    return `${formatNumberBr(Number(v ?? 0))}${u}`;
                  }}
                />
                <Bar dataKey="media" radius={[0, 4, 4, 0]}>
                  {barMedias.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-default-500">{ptBR.comum.semDados}</p>
          )}
          {phMedia != null && (
            <p className="mt-2 text-xs text-default-500">
              {ptBR.dashboard.mediaPhGlobal}: {formatNumberBr(phMedia, 1)}
              {rioSelecionado ? ` (${rioSelecionado.nome})` : ''}
            </p>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardBody className="p-0">
          <h2 className="px-4 pt-4 font-semibold">
            {rioSelecionado
              ? `${ptBR.dashboard.rankingTitulo} — ${rioSelecionado.nome}`
              : ptBR.dashboard.rankingTitulo}
          </h2>
          <Table aria-label={ptBR.dashboard.rankingTitulo}>
            <TableHeader>
              <TableColumn>{ptBR.dashboard.colPonto}</TableColumn>
              <TableColumn>{ptBR.dashboard.colRio}</TableColumn>
              <TableColumn>{ptBR.dashboard.colClassificacao}</TableColumn>
              <TableColumn>{ptBR.dashboard.colNota}</TableColumn>
              <TableColumn>{''}</TableColumn>
            </TableHeader>
            <TableBody emptyContent={ptBR.comum.semDados}>
              {rankingPontos.map((p) => (
                <TableRow key={p.pontoId}>
                  <TableCell className="font-medium">{p.identificador}</TableCell>
                  <TableCell>{p.rioNome}</TableCell>
                  <TableCell>
                    <Chip size="sm" variant="flat">
                      {CLASSIFICACAO_LABEL[p.classificacao] ?? p.classificacaoLabel}
                    </Chip>
                  </TableCell>
                  <TableCell>{formatNumberBr(p.notaGeral, 1)}</TableCell>
                  <TableCell>
                    {p.coordKey ? (
                      <Link
                        to={`/locais/${encodeURIComponent(p.coordKey)}?ponto=${p.pontoId}`}
                        className="text-sm text-primary"
                      >
                        {ptBR.dashboard.verLocal}
                      </Link>
                    ) : (
                      <span className="text-xs text-default-400">{ptBR.ponto.semCoordenadas}</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Card shadow="sm">
      <CardBody className="gap-1">
        <div className="flex items-center gap-2 text-default-500">
          {icon}
          <span className="text-xs font-medium">{label}</span>
        </div>
        <p className="text-2xl font-bold">{value}</p>
      </CardBody>
    </Card>
  );
}
