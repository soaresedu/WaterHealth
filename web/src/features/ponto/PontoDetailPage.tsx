import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Button,
  Chip,
  Tabs,
  Tab,
  Alert,
} from '@heroui/react';
import { ArrowLeft, FileDown } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { CLASSIFICACAO_LABEL, type QualityClass } from '../../lib/quality';
import { formatDateBr } from '../../lib/format';
import { ptBR } from '../../i18n/pt-BR';
import { PontoMapCard } from './PontoMapCard';
import { ResumoQualidadeCard } from './ResumoQualidadeCard';
import { IndicadoresGrid } from './IndicadoresGrid';
import { ComparativoRedeBar } from './ComparativoRedeBar';
import { ColetasTable } from './ColetasTable';
import { PontoHistoricoChart } from './PontoHistoricoChart';
import jsPDF from 'jspdf';

interface PontoOverview {
  ponto: {
    id: number;
    identificador: string;
    rioNome: string;
    classificacao: QualityClass;
    classificacaoLabel: string;
    notaGeral: number;
    status: string;
  };
  ultimaColeta: { id: number; data: string } | null;
  indicadores: Array<{
    chave: string;
    nome: string;
    unidade: string | null;
    valor: number;
    status: string;
  }>;
  mediasPonto: Array<{
    chave: string;
    nome: string;
    unidade: string | null;
    valor: number;
  }>;
  resumoQualidade: {
    classificacao: string;
    classificacaoChave: QualityClass;
    titulo: string;
    descricao: string;
    destaques: string[];
    alertas: string[];
  };
  comparacaoRede: Array<{
    chave: string;
    nome: string;
    unidade: string | null;
    valorPonto: number;
    mediaRede: number | null;
    desvioPercentual: number | null;
    tendencia: 'acima' | 'abaixo' | 'neutro';
  }>;
  coletas: Array<{
    id: number;
    data: string;
    nParametros: number;
    notaGeral?: number;
    classificacao?: string;
    classificacaoLabel?: string;
  }>;
  local: {
    coordKey: string | null;
    pontosNoMesmoLocal: Array<{ id: number; identificador: string }>;
  };
  geoJson: { geometry: { coordinates: [number, number] | null } };
}

interface HistoricoPonto {
  series: Array<{
    chave: string;
    nome: string;
    unidade: string | null;
    pontos: Array<{ data: string; valor: number }>;
  }>;
}

export function PontoDetailPage() {
  const { id } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ['ponto-overview', id],
    queryFn: () => apiFetch<PontoOverview>(`/api/pontos/${id}/overview`),
  });

  const { data: historico } = useQuery({
    queryKey: ['ponto-historico', id],
    queryFn: () => apiFetch<HistoricoPonto>(`/api/pontos/${id}/historico`),
    enabled: !!id,
  });

  const coords = data?.geoJson.geometry.coordinates ?? null;

  const exportPdf = () => {
    if (!data) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`HydroMetric — ${data.ponto.rioNome} — ${data.ponto.identificador}`, 14, 20);
    doc.setFontSize(11);
    const lines = doc.splitTextToSize(data.resumoQualidade.descricao, 180);
    doc.text(lines, 14, 32);
    let y = 32 + lines.length * 6;
    data.indicadores.forEach((ind) => {
      doc.text(`${ind.nome}: ${ind.valor} ${ind.unidade ?? ''} (${ind.status})`, 14, y);
      y += 7;
    });
    doc.save(`ponto-${id}.pdf`);
  };

  if (isLoading) return <p className="text-default-500">{ptBR.comum.carregando}</p>;
  if (!data) return <p>{ptBR.comum.semDados}</p>;

  const temIrmaos = data.local.pontosNoMesmoLocal.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Button as={Link} to="/" isIconOnly variant="bordered" aria-label={ptBR.comum.voltar}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <p className="text-xs text-default-500">{ptBR.ponto.titulo}</p>
            <h1 className="text-xl font-bold">
              {data.ponto.rioNome} — {data.ponto.identificador}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Chip color="success" variant="flat" size="sm">
                {data.ponto.status}
              </Chip>
              <Chip color="primary" variant="flat" size="sm">
                {CLASSIFICACAO_LABEL[data.ponto.classificacao] ?? data.ponto.classificacaoLabel}
              </Chip>
              <span className="text-xs text-default-500">
                Nota {data.ponto.notaGeral.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}
              </span>
              {data.ultimaColeta && (
                <span className="text-xs text-default-500">
                  {ptBR.ponto.ultimaColeta}: {formatDateBr(data.ultimaColeta.data)}
                </span>
              )}
            </div>
          </div>
        </div>
        <Button color="primary" onPress={exportPdf} startContent={<FileDown className="h-4 w-4" />}>
          {ptBR.comum.exportarPdf}
        </Button>
      </div>

      {temIrmaos && data.local.coordKey && (
        <Alert color="warning" variant="flat" title={ptBR.local.bannerMesmoLocal}>
          <div className="flex flex-wrap items-center gap-2">
            {data.local.pontosNoMesmoLocal.map((p) => (
              <Button key={p.id} as={Link} to={`/pontos/${p.id}`} size="sm" variant="flat">
                {p.identificador}
              </Button>
            ))}
            <Button
              as={Link}
              to={`/locais/${encodeURIComponent(data.local.coordKey!)}`}
              size="sm"
              color="primary"
            >
              {ptBR.local.verLocal}
            </Button>
          </div>
        </Alert>
      )}

      <Tabs aria-label={ptBR.ponto.titulo}>
        <Tab key="resumo" title={ptBR.ponto.abaResumo}>
          <div className="mt-4 space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <PontoMapCard coords={coords} identificador={data.ponto.identificador} />
              <ResumoQualidadeCard resumo={data.resumoQualidade} />
            </div>
            <IndicadoresGrid ultima={data.indicadores} medias={data.mediasPonto} />
          </div>
        </Tab>
        <Tab key="historico" title={ptBR.ponto.abaHistorico}>
          <div className="mt-4 space-y-4">
            {historico && <PontoHistoricoChart data={historico} />}
            <ColetasTable coletas={data.coletas} />
          </div>
        </Tab>
        <Tab key="comparativo" title={ptBR.ponto.abaComparativo}>
          <div className="mt-4">
            <ComparativoRedeBar items={data.comparacaoRede} />
          </div>
        </Tab>
      </Tabs>
    </div>
  );
}
