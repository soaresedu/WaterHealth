import { ptBR } from '../../i18n/pt-BR';

export function StatusBadge({ status }: { status: string }) {
  const normalized =
    status === 'Normal' || status === 'ATIVO' || status === 'ATIVO'
      ? 'ok'
      : status === 'Alerta' || status.toLowerCase().includes('aten')
        ? 'alert'
        : 'neutral';

  const label =
    status === 'Normal'
      ? ptBR.comum.normal
      : status === 'Alerta'
        ? ptBR.comum.alerta
        : status === 'ATIVO'
          ? ptBR.comum.ativo
          : status;

  const cls =
    normalized === 'alert'
      ? 'bg-red-50 text-red-700 border-red-200'
      : normalized === 'ok'
        ? 'bg-green-50 text-green-700 border-green-200'
        : 'bg-slate-50 text-slate-600 border-slate-200';

  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {label}
    </span>
  );
}
