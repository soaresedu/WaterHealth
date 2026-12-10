import { useState, useEffect } from 'react';
import { Chip } from '@heroui/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { formatDateBr, formatNumberBr } from '../../lib/format';
import { ptBR } from '../../i18n/pt-BR';
import type { LocalDetail } from '../../types/home';
import { ColetaDetailCard } from './ColetaDetailCard';

type Coleta = LocalDetail['coletas'][number];

export function ColetaTimeline({
  coletas,
  filtroPontoId,
  compact = false,
  limit,
}: {
  coletas: Coleta[];
  filtroPontoId?: number | null;
  compact?: boolean;
  limit?: number;
}) {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filtro, setFiltro] = useState<number | null>(filtroPontoId ?? null);

  useEffect(() => {
    if (filtroPontoId != null) setFiltro(filtroPontoId);
  }, [filtroPontoId]);

  const filtered = filtro != null ? coletas.filter((c) => c.pontoId === filtro) : coletas;
  const list = limit != null ? filtered.slice(0, limit) : filtered;

  if (!coletas.length) {
    return <p className="text-sm text-default-500">{ptBR.ponto.semColetas}</p>;
  }

  return (
    <div className="space-y-2">
      {!compact && filtroPontoId == null && (
        <div className="flex flex-wrap gap-1">
          <Chip
            size="sm"
            variant={filtro === null ? 'solid' : 'flat'}
            color={filtro === null ? 'primary' : 'default'}
            className="cursor-pointer"
            onClick={() => setFiltro(null)}
          >
            {ptBR.coleta.todosPontos}
          </Chip>
          {[...new Map(coletas.map((c) => [c.pontoId, c.identificador])).entries()].map(
            ([pontoId, identificador]) => (
              <Chip
                key={pontoId}
                size="sm"
                variant={filtro === pontoId ? 'solid' : 'flat'}
                color={filtro === pontoId ? 'primary' : 'default'}
                className="cursor-pointer"
                onClick={() => setFiltro(pontoId)}
              >
                {identificador}
              </Chip>
            )
          )}
        </div>
      )}

      <ul className={`space-y-1 ${compact ? 'max-h-48 overflow-y-auto' : ''}`}>
        {list.map((c) => {
          const open = expandedId === c.id;
          return (
            <li
              key={c.id}
              className={`rounded-lg border ${open ? 'border-primary-200 bg-primary-50/30' : 'border-default-100'} px-2 py-1.5`}
            >
              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 text-left text-sm"
                onClick={() => setExpandedId(open ? null : c.id)}
              >
                <span>
                  <span className="font-medium">{formatDateBr(c.data)}</span>
                  <span className="text-default-500"> · {c.identificador}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  <Chip size="sm" variant="flat">
                    {formatNumberBr(c.notaGeral, 1)}
                  </Chip>
                  {open ? (
                    <ChevronUp className="h-4 w-4 text-default-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-default-400" />
                  )}
                </span>
              </button>
              {open && <ColetaDetailCard coleta={c} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
