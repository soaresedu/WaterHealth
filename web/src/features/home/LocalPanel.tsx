import { Link } from 'react-router-dom';
import { Card, CardBody, CardHeader, Chip, Divider, Button, Skeleton, Alert } from '@heroui/react';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { apiFetch } from '../../lib/api';
import { formatNumberBr } from '../../lib/format';
import { CLASSIFICACAO_LABEL, type QualityClass } from '../../lib/quality';
import { ptBR } from '../../i18n/pt-BR';
import type { LocalDetail } from '../../types/home';
import { QueryState } from '../../components/common/QueryState';
import { ColetaTimeline } from '../local/ColetaTimeline';

export function LocalPanel({ coordKey }: { coordKey: string | null }) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['local', coordKey],
    queryFn: () => apiFetch<LocalDetail>(`/api/locais/${encodeURIComponent(coordKey!)}`),
    enabled: !!coordKey,
  });

  if (!coordKey) {
    return (
      <Card className="h-full">
        <CardBody className="flex items-center justify-center text-default-500">
          {ptBR.home.selecioneLocal}
        </CardBody>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardBody className="gap-3">
          <Skeleton className="h-6 w-3/4 rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-32 w-full rounded-lg" />
        </CardBody>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="h-full">
        <CardBody>
          <QueryState error={error} />
        </CardBody>
      </Card>
    );
  }

  if (!data) return null;

  const seriePh = data.serieHistorica.find((s) => s.chave === 'ph');

  return (
    <Card className="h-full overflow-auto">
      <CardHeader className="flex flex-col items-start gap-1 pb-0">
        <p className="text-xs text-default-500">{ptBR.home.localColeta}</p>
        <h2 className="text-lg font-semibold">
          {data.pontos.map((p) => p.identificador).join(' · ')}
        </h2>
        <p className="text-sm text-default-600">{data.resumoCurto}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Chip color="primary" variant="flat" size="sm">
            {CLASSIFICACAO_LABEL[data.classificacao as QualityClass] ?? data.classificacaoLabel}
          </Chip>
          <Chip variant="bordered" size="sm">
            Nota {formatNumberBr(data.notaGeral, 1)}
          </Chip>
          {data.nPontos > 1 && (
            <Chip color="warning" variant="flat" size="sm">
              {data.nPontos} {ptBR.home.pontosNoLocal}
            </Chip>
          )}
        </div>
      </CardHeader>
      <CardBody className="gap-4">
        {data.indicadoresDestaque.length > 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {data.indicadoresDestaque.map((ind) => (
              <div
                key={ind.chave}
                className="rounded-lg border border-default-200 bg-default-50 p-3"
              >
                <p className="text-xs text-default-500">{ind.nome}</p>
                <p className="text-xl font-bold text-primary">
                  {formatNumberBr(ind.valor, ind.chave === 'ph' ? 1 : 0)}
                  {ind.unidade ? ` ${ind.unidade}` : ''}
                </p>
                <Chip
                  size="sm"
                  color={ind.status === 'Alerta' ? 'danger' : 'success'}
                  variant="flat"
                  className="mt-1"
                >
                  {ind.status === 'Alerta' ? ptBR.comum.alerta : ptBR.comum.normal}
                </Chip>
              </div>
            ))}
          </div>
        ) : (
          <Alert color="warning" variant="flat" title={ptBR.coleta.semMedicoesLocal} />
        )}

        {data.pontos.length > 1 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-default-500">
              {ptBR.local.abaPontos}
            </p>
            <div className="flex flex-wrap gap-1">
              {data.pontos.map((p) => (
                <Chip key={p.id} size="sm" variant="flat">
                  {p.identificador}
                </Chip>
              ))}
            </div>
          </div>
        )}

        {seriePh && seriePh.pontos.length > 1 && (
          <div>
            <p className="mb-2 text-sm font-medium">{ptBR.home.evolucaoPh}</p>
            <ResponsiveContainer width="100%" height={100}>
              <LineChart data={seriePh.pontos}>
                <XAxis dataKey="data" hide />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} width={28} />
                <Tooltip formatter={(v) => formatNumberBr(Number(v ?? 0), 1)} />
                <Line type="monotone" dataKey="valor" stroke="#1a5f7a" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <Divider />

        <div>
          <p className="mb-2 text-sm font-semibold">{ptBR.home.timelineColetas}</p>
          <ColetaTimeline coletas={data.coletas} compact limit={8} />
        </div>

        <Button
          as={Link}
          to={`/locais/${encodeURIComponent(data.coordKey)}`}
          color="primary"
          variant="flat"
          className="w-full"
        >
          {ptBR.home.verHistoricoCompleto}
        </Button>
      </CardBody>
    </Card>
  );
}
