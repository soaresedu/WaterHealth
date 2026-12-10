import { useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Chip,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Textarea,
} from '@heroui/react';
import { useHydroStore } from '../../mocks/store';
import type { Rule } from '../../mocks/domain';
import { CLASSIFICATION_LABEL, conflictingRules, formatFaixa, type Classification, type RuleOperator } from '../../lib/classification';
import { ClassificationChip } from '../../components/common/ClassificationChip';
import { formatDateTimeBr } from '../../lib/format';

const OPS: { key: RuleOperator; label: string }[] = [
  { key: 'entre', label: 'Entre' },
  { key: 'menor_igual', label: 'Menor ou igual' },
  { key: 'maior_igual', label: 'Maior ou igual' },
];

export function RulesPage() {
  const rules = useHydroStore((s) => s.rules);
  const indicators = useHydroStore((s) => s.indicators);
  const save = useHydroStore((s) => s.saveRule);
  const [editing, setEditing] = useState<Rule | null>(null);

  const conflicts = useMemo(() => conflictingRules(rules), [rules]);
  const nome = (id: string) => indicators.find((i) => i.id === id)?.nome ?? id;

  const draftConflict =
    editing &&
    rules.some(
      (r) =>
        r.id !== editing.id &&
        r.ativo &&
        editing.ativo &&
        conflictingRules([r, editing]).length > 0
    );

  return (
    <div className="space-y-4">
      <Alert color="primary" variant="flat" title="Como a classificação funciona">
        Cada resultado é comparado com as regras ativas do indicador. Não existe um índice único do ponto.
      </Alert>
      {conflicts.length > 0 && (
        <Alert color="warning" variant="flat" title="Regras em conflito">
          {conflicts.length} par(es) de faixas se sobrepõem. A classe mais grave prevalece na leitura.
        </Alert>
      )}
      <div className="flex justify-end">
        <Button
          color="primary"
          onPress={() =>
            setEditing({
              id: `r-${Math.random().toString(36).slice(2, 7)}`,
              indicadorId: indicators[0]?.id ?? '',
              operador: 'entre',
              min: 0,
              max: 1,
              classificacao: 'adequado',
              descricao: '',
              fonte: 'CONAMA 357/2005',
              observacao: '',
              ativo: true,
              updatedAt: '',
            })
          }
        >
          Nova regra
        </Button>
      </div>
      <Table aria-label="Regras" removeWrapper>
        <TableHeader>
          <TableColumn>Indicador</TableColumn>
          <TableColumn>Regra</TableColumn>
          <TableColumn>Classificação</TableColumn>
          <TableColumn>Fonte</TableColumn>
          <TableColumn>Status</TableColumn>
          <TableColumn>Atualização</TableColumn>
          <TableColumn>Ações</TableColumn>
        </TableHeader>
        <TableBody>
          {rules.map((rule) => (
            <TableRow key={rule.id}>
              <TableCell>{nome(rule.indicadorId)}</TableCell>
              <TableCell>{formatFaixa(rule)}</TableCell>
              <TableCell>
                <ClassificationChip value={rule.classificacao} />
              </TableCell>
              <TableCell>{rule.fonte}</TableCell>
              <TableCell>
                <Chip size="sm" variant="flat" color={rule.ativo ? 'success' : 'default'}>
                  {rule.ativo ? 'Ativa' : 'Inativa'}
                </Chip>
              </TableCell>
              <TableCell>{formatDateTimeBr(rule.updatedAt)}</TableCell>
              <TableCell>
                <Button size="sm" variant="light" onPress={() => setEditing(rule)}>Editar</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Modal isOpen={!!editing} onOpenChange={(o) => !o && setEditing(null)} size="lg" scrollBehavior="inside">
        <ModalContent>
          {(onClose) =>
            editing && (
              <>
                <ModalHeader>Regra de classificação</ModalHeader>
                <ModalBody className="gap-3">
                  {draftConflict && (
                    <Alert color="warning" variant="flat" title="Conflito">
                      Esta faixa se sobrepõe a outra regra ativa do mesmo indicador.
                    </Alert>
                  )}
                  <Select
                    label="Indicador"
                    selectedKeys={[editing.indicadorId]}
                    onSelectionChange={(k) => setEditing({ ...editing, indicadorId: String([...k][0] ?? editing.indicadorId) })}
                    items={indicators}
                  >
                    {(item) => <SelectItem key={item.id}>{item.nome}</SelectItem>}
                  </Select>
                  <Select
                    label="Operador"
                    selectedKeys={[editing.operador]}
                    onSelectionChange={(k) => setEditing({ ...editing, operador: String([...k][0]) as RuleOperator })}
                    items={OPS}
                  >
                    {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
                  </Select>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="Limite mínimo"
                      type="number"
                      value={editing.min == null ? '' : String(editing.min)}
                      onValueChange={(v) => setEditing({ ...editing, min: v === '' ? null : Number(v) })}
                    />
                    <Input
                      label="Limite máximo"
                      type="number"
                      value={editing.max == null ? '' : String(editing.max)}
                      onValueChange={(v) => setEditing({ ...editing, max: v === '' ? null : Number(v) })}
                    />
                  </div>
                  <Select
                    label="Classificação"
                    selectedKeys={[editing.classificacao]}
                    onSelectionChange={(k) => setEditing({ ...editing, classificacao: String([...k][0]) as Classification })}
                    items={(Object.keys(CLASSIFICATION_LABEL) as Classification[]).map((c) => ({ key: c, label: CLASSIFICATION_LABEL[c] }))}
                  >
                    {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
                  </Select>
                  <Textarea label="Descrição" value={editing.descricao} onValueChange={(descricao) => setEditing({ ...editing, descricao })} />
                  <Input label="Fonte" value={editing.fonte} onValueChange={(fonte) => setEditing({ ...editing, fonte })} />
                  <Textarea label="Observação" value={editing.observacao} onValueChange={(observacao) => setEditing({ ...editing, observacao })} />
                  <Switch isSelected={editing.ativo} onValueChange={(ativo) => setEditing({ ...editing, ativo })}>Ativa</Switch>
                </ModalBody>
                <ModalFooter>
                  <Button variant="light" onPress={onClose}>Cancelar</Button>
                  <Button color="primary" onPress={() => { save(editing); onClose(); }}>Salvar</Button>
                </ModalFooter>
              </>
            )
          }
        </ModalContent>
      </Modal>
    </div>
  );
}
