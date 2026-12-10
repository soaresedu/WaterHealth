import { Chip } from '@heroui/react';
import { CLASSIFICATION_LABEL, type Classification } from '../../lib/classification';

const COLOR = {
  adequado: 'success',
  atencao: 'warning',
  fora: 'danger',
} as const;

export function ClassificationChip({
  value,
  size = 'sm',
}: {
  value: Classification | null;
  size?: 'sm' | 'md' | 'lg';
}) {
  if (!value) {
    return (
      <Chip size={size} variant="flat">
        Sem regra
      </Chip>
    );
  }
  return (
    <Chip size={size} color={COLOR[value]} variant="flat">
      {CLASSIFICATION_LABEL[value]}
    </Chip>
  );
}
