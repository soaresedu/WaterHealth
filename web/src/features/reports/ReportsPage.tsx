import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch, apiDownload } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ptBR } from '../../i18n/pt-BR';
import jsPDF from 'jspdf';

export function ReportsPage() {
  const [rioId, setRioId] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  const q = new URLSearchParams({ tipo: 'regulatorio' });
  if (dataInicio) q.set('dataInicio', dataInicio);
  if (dataFim) q.set('dataFim', dataFim);
  if (rioId) q.set('rioId', rioId);

  const { data, refetch } = useQuery({
    queryKey: ['relatorio-preview', rioId, dataInicio, dataFim],
    queryFn: () => apiFetch<Record<string, unknown>>(`/api/relatorios/preview?${q}`),
    enabled: false,
  });

  const exportPdf = () => {
    const doc = new jsPDF();
    doc.text('HydroMetric — Relatório regulatório', 14, 20);
    doc.setFontSize(10);
    doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 14, 30);
    doc.save('relatorio-hydrometric.pdf');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{ptBR.relatorios.titulo}</h1>
        <p className="text-sm text-[var(--color-muted)]">{ptBR.relatorios.subtitulo}</p>
      </div>
      <Card className="max-w-xl space-y-4">
        <label className="block text-sm">
          {ptBR.relatorios.rioOpcional}
          <input
            value={rioId}
            onChange={(e) => setRioId(e.target.value)}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label className="text-sm">
            {ptBR.relatorios.inicio}
            <input
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              className="mt-1 w-full rounded border px-3 py-2"
            />
          </label>
          <label className="text-sm">
            {ptBR.relatorios.fim}
            <input
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
              className="mt-1 w-full rounded border px-3 py-2"
            />
          </label>
        </div>
        <Button onClick={() => void refetch()}>{ptBR.relatorios.preview}</Button>
      </Card>
      {data && (
        <Card>
          <pre className="max-h-64 overflow-auto text-xs">{JSON.stringify(data, null, 2)}</pre>
          <div className="mt-4 flex gap-2">
            <Button onClick={exportPdf}>{ptBR.relatorios.pdfCliente}</Button>
            <Button
              variant="secondary"
              onClick={() =>
                void apiDownload(
                  '/api/relatorios/export',
                  {
                    formato: 'csv',
                    dataInicio: dataInicio || undefined,
                    dataFim: dataFim || undefined,
                    rioId: rioId ? Number(rioId) : undefined,
                  },
                  'relatorio.csv'
                )
              }
            >
              {ptBR.relatorios.downloadCsv}
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                void apiDownload(
                  '/api/relatorios/export',
                  {
                    formato: 'xlsx',
                    dataInicio: dataInicio || undefined,
                    dataFim: dataFim || undefined,
                    rioId: rioId ? Number(rioId) : undefined,
                  },
                  'relatorio.xlsx'
                )
              }
            >
              {ptBR.relatorios.downloadXlsx}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
