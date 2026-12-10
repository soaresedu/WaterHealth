import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card, CardBody, CardHeader, Chip } from '@heroui/react';
import { CLASSIFICACAO_LABEL, type QualityClass } from '../../lib/quality';
import { ptBR } from '../../i18n/pt-BR';

type Resumo = {
  classificacao: string;
  classificacaoChave: QualityClass;
  titulo: string;
  descricao: string;
  destaques: string[];
  alertas: string[];
};

const clsColor: Record<QualityClass, 'success' | 'primary' | 'warning' | 'danger'> = {
  excelente: 'success',
  boa: 'primary',
  regular: 'warning',
  ruim: 'danger',
};

export function ResumoQualidadeCard({ resumo }: { resumo: Resumo }) {
  return (
    <Card>
      <CardHeader className="flex justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase text-default-500">
            {ptBR.ponto.resumoQualidade}
          </p>
          <h2 className="text-xl font-bold">{resumo.titulo}</h2>
          <Chip className="mt-2" color={clsColor[resumo.classificacaoChave]} variant="flat" size="sm">
            {CLASSIFICACAO_LABEL[resumo.classificacaoChave] ?? resumo.classificacao}
          </Chip>
        </div>
        {resumo.alertas.length > 0 ? (
          <AlertTriangle className="h-8 w-8 shrink-0 text-warning" />
        ) : (
          <CheckCircle2 className="h-8 w-8 shrink-0 text-success" />
        )}
      </CardHeader>
      <CardBody className="gap-3">
        <p className="text-sm leading-relaxed text-default-600">{resumo.descricao}</p>
        {resumo.destaques.map((d, i) => (
          <p key={i} className="flex gap-2 text-sm">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            {d}
          </p>
        ))}
        {resumo.alertas.map((a, i) => (
          <p key={i} className="flex gap-2 text-sm text-danger">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {a}
          </p>
        ))}
      </CardBody>
    </Card>
  );
}
