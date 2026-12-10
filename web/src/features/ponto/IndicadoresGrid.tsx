import { Card, CardBody, Chip, Progress } from '@heroui/react';
import { formatNumberBr } from '../../lib/format';
import { ptBR } from '../../i18n/pt-BR';
import { THRESHOLDS } from '../../lib/quality';

type Indicador = {
  chave: string;
  nome: string;
  unidade: string | null;
  valor: number;
  status?: string;
};

export function IndicadoresGrid({
  ultima,
  medias,
}: {
  ultima: Indicador[];
  medias: Indicador[];
}) {
  const mediaMap = new Map(medias.map((m) => [m.chave, m.valor]));
  const items = ultima.length ? ultima : medias;

  if (!items.length) {
    return <p className="text-sm text-default-500">{ptBR.ponto.semColetas}</p>;
  }

  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold">{ptBR.ponto.indicadores}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((ind) => {
          const mediaHist = mediaMap.get(ind.chave);
          const alerta = ind.status === 'Alerta';
          return (
            <Card key={ind.chave} className={alerta ? 'border-danger' : ''}>
              <CardBody className="gap-2">
                <p className="text-xs text-default-500">{ind.nome}</p>
                <p className={`text-2xl font-bold ${alerta ? 'text-danger' : 'text-primary'}`}>
                  {formatNumberBr(ind.valor)}
                  {ind.unidade && (
                    <span className="ml-1 text-sm font-normal text-default-500">{ind.unidade}</span>
                  )}
                </p>
                {ind.status && (
                  <Chip size="sm" color={alerta ? 'danger' : 'success'} variant="flat">
                    {ind.status === 'Alerta' ? ptBR.comum.alerta : ptBR.comum.normal}
                  </Chip>
                )}
                {ultima.length > 0 && mediaHist != null && (
                  <p className="text-xs text-default-500">
                    {ptBR.ponto.mediaHistorica}: {formatNumberBr(mediaHist)} {ind.unidade ?? ''}
                  </p>
                )}
                {ind.chave === 'ph' && (
                  <Progress
                    size="sm"
                    value={Math.min(100, (ind.valor / 14) * 100)}
                    color="primary"
                    aria-label="pH"
                  />
                )}
                {ind.chave === 'ph' && (
                  <p className="text-[10px] text-default-400">
                    {THRESHOLDS.ph.min} – {THRESHOLDS.ph.max}
                  </p>
                )}
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
