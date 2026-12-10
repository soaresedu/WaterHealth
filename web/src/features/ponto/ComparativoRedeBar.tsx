import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { Card, CardBody, CardHeader, Progress } from '@heroui/react';
import { formatNumberBr } from '../../lib/format';
import { ptBR } from '../../i18n/pt-BR';

type Item = {
  chave: string;
  nome: string;
  unidade: string | null;
  valorPonto: number;
  mediaRede: number | null;
  desvioPercentual: number | null;
  tendencia: 'acima' | 'abaixo' | 'neutro';
};

export function ComparativoRedeBar({ items }: { items: Item[] }) {
  if (!items.length) return null;

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">{ptBR.ponto.comparativoRede}</h2>
      </CardHeader>
      <CardBody className="gap-4">
        {items.map((item) => {
          const Icon =
            item.tendencia === 'acima'
              ? TrendingUp
              : item.tendencia === 'abaixo'
                ? TrendingDown
                : Minus;
          const color =
            item.tendencia === 'acima'
              ? 'text-warning'
              : item.tendencia === 'abaixo'
                ? 'text-success'
                : 'text-default-400';
          const tendenciaLabel =
            item.tendencia === 'acima'
              ? ptBR.ponto.acimaMedia
              : item.tendencia === 'abaixo'
                ? ptBR.ponto.abaixoMedia
                : ptBR.ponto.naMedia;
          const pct = item.desvioPercentual != null ? Math.min(100, Math.abs(item.desvioPercentual)) : 0;

          return (
            <div key={item.chave} className="border-b border-default-100 pb-3 last:border-0">
              <div className="mb-1 flex justify-between">
                <p className="font-medium">{item.nome}</p>
                <span className={`flex items-center gap-1 text-sm font-medium ${color}`}>
                  <Icon className="h-4 w-4" />
                  {tendenciaLabel}
                  {item.desvioPercentual != null && (
                    <span className="text-xs">
                      ({item.desvioPercentual > 0 ? '+' : ''}
                      {formatNumberBr(item.desvioPercentual, 1)}%)
                    </span>
                  )}
                </span>
              </div>
              <p className="mb-2 text-xs text-default-500">
                Ponto: {formatNumberBr(item.valorPonto)} {item.unidade ?? ''} · Rede:{' '}
                {item.mediaRede != null ? formatNumberBr(item.mediaRede) : '—'} {item.unidade ?? ''}
              </p>
              <Progress size="sm" value={pct} color={item.tendencia === 'acima' ? 'warning' : 'primary'} />
            </div>
          );
        })}
      </CardBody>
    </Card>
  );
}
