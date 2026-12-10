import { Chip } from '@heroui/react';
import { formatNumberBr } from '../../lib/format';
import { ptBR } from '../../i18n/pt-BR';
import type { LocalDetail } from '../../types/home';

type Coleta = LocalDetail['coletas'][number];

export function ColetaDetailCard({ coleta }: { coleta: Coleta }) {
  if (!coleta.principais?.length) {
    return (
      <p className="text-xs text-default-500">{ptBR.coleta.semParametros}</p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 pt-2">
      {coleta.principais.map((p) => (
        <div
          key={p.chave}
          className="rounded-md border border-default-200 bg-default-50 px-2 py-1.5"
        >
          <p className="text-[10px] uppercase text-default-400">{p.chave}</p>
          <p className="text-sm font-semibold">
            {formatNumberBr(p.valor, p.chave === 'ph' ? 1 : 0)}
            {p.unidade ? ` ${p.unidade}` : ''}
          </p>
          <Chip
            size="sm"
            variant="flat"
            color={p.status === 'Alerta' ? 'danger' : 'success'}
            className="mt-0.5"
          >
            {p.status === 'Alerta' ? ptBR.comum.alerta : ptBR.comum.normal}
          </Chip>
        </div>
      ))}
    </div>
  );
}
