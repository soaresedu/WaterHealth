import { Card, CardBody, Chip } from '@heroui/react';
import { useHydroStore } from '../../mocks/store';
import { formatDateTimeBr } from '../../lib/format';

export function AdminDashboardPage() {
  const indicators = useHydroStore((s) => s.indicators);
  const points = useHydroStore((s) => s.points);
  const samples = useHydroStore((s) => s.samples);
  const imports = useHydroStore((s) => s.imports);
  const audit = useHydroStore((s) => s.audit);
  const coletas = new Set(samples.map((s) => `${s.pontoId}:${s.data}`)).size;
  const ultima = imports[0];

  const uso = indicators.map((ind) => ({
    nome: ind.nome,
    n: samples.filter((s) => s.indicadorId === ind.id).length,
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi label="Indicadores cadastrados" value={indicators.length} />
        <Kpi label="Pontos de coleta" value={points.length} />
        <Kpi label="Coletas" value={coletas} />
        <Kpi label="Resultados" value={samples.length} />
        <Kpi label="Última importação" value={ultima ? formatDateTimeBr(ultima.data) : '—'} small />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card shadow="sm">
          <CardBody className="gap-3">
            <h2 className="text-sm font-medium text-slate-600">Últimas importações</h2>
            {imports.slice(0, 4).map((imp) => (
              <div key={imp.id} className="flex items-center justify-between gap-3 border-b border-slate-100 py-2 last:border-0">
                <div>
                  <p className="text-sm font-medium">{imp.arquivo}</p>
                  <p className="text-xs text-slate-500">{formatDateTimeBr(imp.data)} · {imp.linhas} linhas</p>
                </div>
                <Chip size="sm" color={imp.status === 'sucesso' ? 'success' : 'warning'} variant="flat">
                  {imp.status === 'sucesso' ? 'Sucesso' : 'Com erros'}
                </Chip>
              </div>
            ))}
          </CardBody>
        </Card>
        <Card shadow="sm">
          <CardBody className="gap-3">
            <h2 className="text-sm font-medium text-slate-600">Últimas alterações</h2>
            {audit.slice(0, 4).map((a) => (
              <div key={a.id} className="border-b border-slate-100 py-2 last:border-0">
                <p className="text-sm">{a.resumo}</p>
                <p className="text-xs text-slate-500">{formatDateTimeBr(a.data)} · {a.usuario}</p>
              </div>
            ))}
          </CardBody>
        </Card>
        <Card shadow="sm">
          <CardBody className="gap-2">
            <h2 className="text-sm font-medium text-slate-600">Indicadores mais utilizados</h2>
            {uso.map((u) => (
              <div key={u.nome} className="flex justify-between text-sm">
                <span>{u.nome}</span>
                <span className="text-slate-500">{u.n} resultados</span>
              </div>
            ))}
          </CardBody>
        </Card>
        <Card shadow="sm">
          <CardBody className="gap-2">
            <h2 className="text-sm font-medium text-slate-600">Problemas recentes de importação</h2>
            {imports.filter((i) => i.problemas.length).length === 0 && (
              <p className="text-sm text-slate-500">Nenhum problema recente.</p>
            )}
            {imports
              .filter((i) => i.problemas.length)
              .slice(0, 2)
              .flatMap((i) => i.problemas.map((p) => (
                <p key={`${i.id}-${p}`} className="text-sm text-danger">{i.arquivo}: {p}</p>
              )))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function Kpi({ label, value, small }: { label: string; value: number | string; small?: boolean }) {
  return (
    <Card shadow="sm">
      <CardBody>
        <p className="text-sm text-slate-500">{label}</p>
        <p className={small ? 'mt-1 text-base font-semibold' : 'mt-1 text-3xl font-semibold'}>{value}</p>
      </CardBody>
    </Card>
  );
}
