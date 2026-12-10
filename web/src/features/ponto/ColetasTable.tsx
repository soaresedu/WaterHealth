import {
  Card,
  CardBody,
  CardHeader,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Chip,
} from '@heroui/react';
import { formatDateBr, formatNumberBr } from '../../lib/format';
import { CLASSIFICACAO_LABEL, type QualityClass } from '../../lib/quality';
import { ptBR } from '../../i18n/pt-BR';

type Coleta = {
  id: number;
  data: string;
  nParametros: number;
  notaGeral?: number;
  classificacao?: string;
  classificacaoLabel?: string;
};

export function ColetasTable({ coletas }: { coletas: Coleta[] }) {
  if (!coletas.length) {
    return (
      <Card>
        <CardBody>
          <p className="text-default-500">{ptBR.ponto.semColetas}</p>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">{ptBR.ponto.historicoColetas}</h2>
      </CardHeader>
      <CardBody className="p-0">
        <Table aria-label={ptBR.ponto.historicoColetas}>
          <TableHeader>
            <TableColumn>{ptBR.ponto.colData}</TableColumn>
            <TableColumn>{ptBR.ponto.colNota}</TableColumn>
            <TableColumn>{ptBR.ponto.colClassificacao}</TableColumn>
            <TableColumn>{ptBR.ponto.colParametros}</TableColumn>
          </TableHeader>
          <TableBody>
            {coletas.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{formatDateBr(c.data)}</TableCell>
                <TableCell>
                  {c.notaGeral != null ? formatNumberBr(c.notaGeral, 1) : '—'}
                </TableCell>
                <TableCell>
                  {c.classificacao ? (
                    <Chip size="sm" variant="flat">
                      {CLASSIFICACAO_LABEL[c.classificacao as QualityClass] ??
                        c.classificacaoLabel}
                    </Chip>
                  ) : (
                    '—'
                  )}
                </TableCell>
                <TableCell>{c.nParametros}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardBody>
    </Card>
  );
}
