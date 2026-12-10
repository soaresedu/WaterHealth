import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CloudUpload, CheckCircle2, Send } from 'lucide-react';
import { PreviewTable } from './PreviewTable';
import { Card, CardBody, Button, Chip } from '@heroui/react';
import { ptBR } from '../../i18n/pt-BR';

interface ValidationResult {
  passed: boolean;
  checks: Array<{ id: string; label: string; ok: boolean }>;
  previewRows: Array<Record<string, unknown>>;
  totalRows: number;
  error?: string;
}

export function UploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);

  const onFile = async (f: File) => {
    setFile(f);
    setLoading(true);
    const fd = new FormData();
    fd.append('file', f);
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch('/api/import/validate', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const json = await res.json();
      if (json.success) setValidation(json.data);
      else setValidation(null);
      if (!json.success) alert(json.message || json.data?.error || 'Falha na validação');
    } finally {
      setLoading(false);
    }
  };

  const onConfirm = async () => {
    if (!file) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('file', file);
    const token = localStorage.getItem('accessToken');
    const res = await fetch('/api/import/upload', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: fd,
    });
    const json = await res.json();
    setLoading(false);
    if (json.success) navigate('/');
    else alert(json.message || 'Falha no envio');
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">{ptBR.upload.titulo}</h1>
      <p className="mb-6 text-sm text-default-500">{ptBR.upload.subtitulo}</p>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <Card>
            <CardBody>
            <label className="flex cursor-pointer flex-col items-center rounded-lg border-2 border-dashed border-default-300 p-8 text-center">
              <CloudUpload className="mb-2 h-10 w-10 text-[var(--color-primary)]" />
              <span className="text-sm font-medium">{ptBR.upload.arrastar}</span>
              <span className="mt-1 text-xs text-[var(--color-muted)]">{ptBR.upload.formatos}</span>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void onFile(f);
                }}
              />
            </label>
            </CardBody>
          </Card>
          {validation && (
            <Card>
              <CardBody>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase">{ptBR.upload.validacao}</h2>
                <Chip color={validation.passed ? 'success' : 'danger'} size="sm" variant="flat">
                  {validation.passed ? ptBR.upload.passed : ptBR.upload.failed}
                </Chip>
              </div>
              <ul className="space-y-2">
                {validation.checks.map((c) => (
                  <li key={c.id} className="flex items-center gap-2 text-sm">
                    <CheckCircle2
                      className={`h-4 w-4 ${c.ok ? 'text-green-600' : 'text-slate-300'}`}
                    />
                    {c.label}
                  </li>
                ))}
              </ul>
              </CardBody>
            </Card>
          )}
          <Button
            className="w-full"
            color="primary"
            isDisabled={!validation?.passed || loading}
            isLoading={loading}
            onPress={() => void onConfirm()}
            startContent={<Send className="h-4 w-4" />}
          >
            {ptBR.upload.confirmar}
          </Button>
        </div>
        <Card className="lg:col-span-2">
          <CardBody>
          <div className="mb-4 flex justify-between">
            <h2 className="text-xs font-bold uppercase">{ptBR.upload.preview}</h2>
            <span className="text-xs text-[var(--color-muted)]">
              {ptBR.upload.previewLinhas
                .replace('{n}', String(validation?.previewRows.length ?? 0))
                .replace('{total}', String(validation?.totalRows ?? 0))}
            </span>
          </div>
          <div className="overflow-x-auto">
            {validation?.error && (
              <p className="mb-2 text-sm text-red-600">{validation.error}</p>
            )}
            <PreviewTable rows={validation?.previewRows ?? []} />
          </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

