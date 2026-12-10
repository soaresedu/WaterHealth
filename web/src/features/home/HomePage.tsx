import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardBody, Chip, Skeleton } from '@heroui/react';
import { MapPin, Droplets, AlertTriangle, Activity } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { MapView } from '../map/MapView';
import { LocalPanel } from './LocalPanel';
import { CLASSIFICACAO_LABEL, type QualityClass } from '../../lib/quality';
import { formatNumberBr } from '../../lib/format';
import { ptBR } from '../../i18n/pt-BR';
import type { HomeData } from '../../types/home';
import { MARKER_COLORS, MARKER_LABELS } from '../../lib/quality';
import { QueryState } from '../../components/common/QueryState';

export function HomePage() {
  const [selectedCoordKey, setSelectedCoordKey] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['home'],
    queryFn: () => apiFetch<HomeData>('/api/home'),
    refetchInterval: 60_000,
  });

  const features = data?.mapa.features ?? [];
  const kpis = data?.kpis;

  if (isError) {
    return <QueryState error={error} />;
  }

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{ptBR.home.titulo}</h1>
        <p className="text-sm text-default-500">{ptBR.home.subtitulo}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))
        ) : (
          <>
            <KpiCard
              icon={<MapPin className="h-5 w-5 text-primary" />}
              label={ptBR.home.kpiLocais}
              value={String(kpis?.totalLocais ?? 0)}
              sub={`${kpis?.totalPontos ?? 0} pontos`}
            />
            <KpiCard
              icon={<Droplets className="h-5 w-5 text-primary" />}
              label={ptBR.home.kpiColetas}
              value={String(kpis?.totalColetas ?? 0)}
              sub={`${kpis?.pontosComColeta ?? 0} com dados`}
            />
            <KpiCard
              icon={<AlertTriangle className="h-5 w-5 text-danger" />}
              label={ptBR.home.kpiAlertas}
              value={String(kpis?.alertasCriticos ?? 0)}
              sub={ptBR.dashboard.requerAtencao}
            />
            <KpiCard
              icon={<Activity className="h-5 w-5 text-primary" />}
              label={ptBR.home.kpiRede}
              value={CLASSIFICACAO_LABEL[kpis?.classificacaoRede as QualityClass] ?? '—'}
              sub={`Nota ${formatNumberBr(kpis?.notaMediaRede ?? 0, 1)}`}
            />
          </>
        )}
      </div>

      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[1fr_340px]">
        <Card className="min-h-0 overflow-hidden">
          <CardBody className="relative h-full min-h-[320px] p-0">
            {!isLoading && (
              <MapView
                features={features}
                selectedCoordKey={selectedCoordKey}
                onSelect={setSelectedCoordKey}
                className="h-full min-h-[320px] w-full"
              />
            )}
            <div className="absolute bottom-3 left-3 flex gap-3 rounded-lg bg-white/90 px-3 py-2 text-xs shadow-sm">
              {(['good', 'regular', 'poor'] as const).map((q) => (
                <span key={q} className="flex items-center gap-1">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: MARKER_COLORS[q] }} />
                  {MARKER_LABELS[q]}
                </span>
              ))}
            </div>
          </CardBody>
        </Card>
        <LocalPanel coordKey={selectedCoordKey} />
      </div>

      {data?.alertas && data.alertas.length > 0 && (
        <Card>
          <CardBody className="gap-2">
            <p className="text-sm font-semibold">{ptBR.home.alertasRecentes}</p>
            <div className="flex flex-wrap gap-2">
              {data.alertas.map((a, i) => (
                <Chip key={i} color="danger" variant="flat" size="sm">
                  {a.identificador}: {a.parametro}
                </Chip>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Card shadow="sm">
      <CardBody className="gap-1">
        <div className="flex items-center gap-2 text-default-500">
          {icon}
          <span className="text-xs font-medium">{label}</span>
        </div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-xs text-default-400">{sub}</p>
      </CardBody>
    </Card>
  );
}
