import { Alert, Spinner } from '@heroui/react';
import { ptBR } from '../../i18n/pt-BR';

export function QueryState({
  loading,
  error,
  empty,
  emptyMessage,
}: {
  loading?: boolean;
  error?: Error | null;
  empty?: boolean;
  emptyMessage?: string;
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-default-500">
        <Spinner size="sm" />
        {ptBR.comum.carregando}
      </div>
    );
  }

  if (error) {
    return (
      <Alert color="danger" variant="flat" title="Erro ao carregar dados">
        {error.message || 'Verifique se a API está em execução (porta 3000).'}
      </Alert>
    );
  }

  if (empty) {
    return (
      <Alert color="warning" variant="flat" title={emptyMessage ?? ptBR.comum.semDados} />
    );
  }

  return null;
}
