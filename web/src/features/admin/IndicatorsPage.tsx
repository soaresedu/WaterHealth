import { useMemo, useState } from 'react';
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
  Switch,
  Textarea,
} from '@heroui/react';
import { FlaskConical, Plus } from 'lucide-react';
import { useHydroStore } from '../../mocks/store';
import type { Indicator, IndicatorType } from '../../mocks/domain';
import { formatDateTimeBr } from '../../lib/format';
import { obsCard, obsLabel } from '../../components/ui/surface';

const TIPOS: { key: IndicatorType; label: string }[] = [
  { key: 'quimico', label: 'Químico' },
  { key: 'fisico', label: 'Físico' },
  { key: 'biologico', label: 'Biológico' },
];

const empty = (): Indicator => ({
  id: `ind-${Math.random().toString(36).slice(2, 7)}`,
  nome: '',
  codigo: '',
  descricao: '',
  unidade: '',
  tipo: 'quimico',
  ativo: true,
  updatedAt: '',
});

export function IndicatorsPage() {
  const indicators = useHydroStore((s) => s.indicators);
  const rules = useHydroStore((s) => s.rules);
  const save = useHydroStore((s) => s.saveIndicator);
  const setActive = useHydroStore((s) => s.setIndicatorActive);
  const [editing, setEditing] = useState<Indicator | null>(null);
  const [confirm, setConfirm] = useState<Indicator | null>(null);
  const [busca, setBusca] = useState('');
  const [tipo, setTipo] = useState('todos');
  const [status, setStatus] = useState('todos');

  const ativos = indicators.filter((i) => i.ativo).length;
  const comUnidade = indicators.filter((i) => i.unidade.trim()).length;
  const tiposEmUso = new Set(indicators.map((i) => i.tipo));

  const linhas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return indicators.filter((ind) => {
      if (tipo !== 'todos' && ind.tipo !== tipo) return false;
      if (status === 'ativos' && !ind.ativo) return false;
      if (status === 'inativos' && ind.ativo) return false;
      if (!q) return true;
      return `${ind.nome} ${ind.codigo} ${ind.descricao}`.toLowerCase().includes(q);
    });
  }, [indicators, busca, tipo, status]);

  return (
    <div className="space-y-5">
      <section className={`${obsCard} flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between`}>
        <div className="flex gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e7f4f8] text-[#1a5f7a]">
            <FlaskConical className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">Indicadores</h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
              Cadastro dos parâmetros usados nas regras desta área interna. A nota e a classe do observatório público
              continuam calculadas pela API, com as medições das coletas.
            </p>
          </div>
        </div>
        <Button color="primary" className="rounded-full" startContent={<Plus className="h-4 w-4" />} onPress={() => setEditing(empty())}>
          Novo indicador
        </Button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Resumo label="Cadastrados" value={String(indicators.length)} hint={`${ativos} ativos · ${indicators.length - ativos} inativos`} />
        <Resumo
          label="Tipos em uso"
          value={String(tiposEmUso.size)}
          hint={
            tiposEmUso.size === 0
              ? 'Nenhum tipo cadastrado.'
              : [...tiposEmUso].map((t) => TIPOS.find((item) => item.key === t)?.label ?? t).join(', ')
          }
        />
        <Resumo
          label="Com unidade"
          value={indicators.length === 0 ? '—' : String(comUnidade)}
          hint={indicators.length === 0 ? 'Não há indicadores.' : `${indicators.length - comUnidade} sem unidade preenchida.`}
        />
        <Resumo
          label="Regras ligadas"
          value={String(rules.filter((r) => indicators.some((i) => i.id === r.indicadorId)).length)}
          hint="Regras do cadastro interno associadas a algum indicador."
        />
      </section>

      <section className={`${obsCard} grid gap-3 p-3 md:grid-cols-[1.4fr_0.8fr_0.8fr]`}>
        <Input
          label="Buscar"
          size="sm"
          placeholder="Nome ou código"
          value={busca}
          onValueChange={setBusca}
        />
        <Select
          label="Tipo"
          size="sm"
          selectedKeys={[tipo]}
          onSelectionChange={(k) => setTipo(String([...k][0] ?? 'todos'))}
          items={[{ key: 'todos', label: 'Todos' }, ...TIPOS]}
        >
          {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
        </Select>
        <Select
          label="Status"
          size="sm"
          selectedKeys={[status]}
          onSelectionChange={(k) => setStatus(String([...k][0] ?? 'todos'))}
          items={[
            { key: 'todos', label: 'Todos' },
            { key: 'ativos', label: 'Ativos' },
            { key: 'inativos', label: 'Inativos' },
          ]}
        >
          {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
        </Select>
      </section>

      <section className={`${obsCard} overflow-hidden`}>
        <div className="flex items-center justify-between px-5 pt-5">
          <p className="text-sm text-slate-500">
            {linhas.length} de {indicators.length} indicadores
          </p>
        </div>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-y border-[#eef2f6] text-[11px] uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3 font-semibold">Parâmetro</th>
                <th className="px-3 py-3 font-semibold">Código</th>
                <th className="px-3 py-3 font-semibold">Unidade</th>
                <th className="px-3 py-3 font-semibold">Tipo</th>
                <th className="px-3 py-3 font-semibold">Regras</th>
                <th className="px-3 py-3 font-semibold">Atualização</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Ação</th>
              </tr>
            </thead>
            <tbody>
              {linhas.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-slate-500">
                    Nenhum indicador neste filtro.
                  </td>
                </tr>
              )}
              {linhas.map((ind) => {
                const nRegras = rules.filter((r) => r.indicadorId === ind.id && r.ativo).length;
                return (
                  <tr key={ind.id} className="border-b border-[#f3f6fa] last:border-0">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{ind.nome}</p>
                      {ind.descricao && <p className="mt-0.5 max-w-xs text-xs text-slate-500">{ind.descricao}</p>}
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{ind.codigo}</span>
                    </td>
                    <td className="px-3 py-3.5 text-slate-600">{ind.unidade || '—'}</td>
                    <td className="px-3 py-3.5 text-slate-600">{TIPOS.find((t) => t.key === ind.tipo)?.label}</td>
                    <td className="px-3 py-3.5 text-slate-600">{nRegras}</td>
                    <td className="px-3 py-3.5 text-slate-500">{ind.updatedAt ? formatDateTimeBr(ind.updatedAt) : '—'}</td>
                    <td className="px-3 py-3.5">
                      <Switch
                        size="sm"
                        isSelected={ind.ativo}
                        aria-label={ind.ativo ? 'Desativar indicador' : 'Ativar indicador'}
                        onValueChange={() => setConfirm(ind)}
                      >
                        <span className="text-xs text-slate-600">{ind.ativo ? 'Ativo' : 'Inativo'}</span>
                      </Switch>
                    </td>
                    <td className="px-5 py-3.5">
                      <Button size="sm" variant="light" onPress={() => setEditing(ind)}>
                        Editar
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-xs leading-relaxed text-slate-500">
        Ativar ou desativar muda só este cadastro. Resultados já importados permanecem. Isso não altera o cálculo da
        nota nem da classe na área pública.
      </p>

      <Modal isOpen={!!editing} onOpenChange={(o) => !o && setEditing(null)} size="lg">
        <ModalContent>
          {(onClose) =>
            editing && (
              <>
                <ModalHeader>{editing.nome ? 'Editar indicador' : 'Novo indicador'}</ModalHeader>
                <ModalBody className="gap-3">
                  <Input label="Nome" value={editing.nome} onValueChange={(nome) => setEditing({ ...editing, nome })} />
                  <Input label="Código" value={editing.codigo} onValueChange={(codigo) => setEditing({ ...editing, codigo: codigo.toUpperCase() })} />
                  <Textarea label="Descrição" value={editing.descricao} onValueChange={(descricao) => setEditing({ ...editing, descricao })} />
                  <Input label="Unidade" value={editing.unidade} onValueChange={(unidade) => setEditing({ ...editing, unidade })} />
                  <Select
                    label="Tipo de dado"
                    selectedKeys={[editing.tipo]}
                    onSelectionChange={(k) => setEditing({ ...editing, tipo: String([...k][0] ?? 'quimico') as IndicatorType })}
                    items={TIPOS}
                  >
                    {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
                  </Select>
                  <Switch isSelected={editing.ativo} onValueChange={(ativo) => setEditing({ ...editing, ativo })}>
                    Ativo
                  </Switch>
                </ModalBody>
                <ModalFooter>
                  <Button variant="light" onPress={onClose}>
                    Cancelar
                  </Button>
                  <Button
                    color="primary"
                    isDisabled={!editing.nome || !editing.codigo}
                    onPress={() => {
                      save(editing);
                      onClose();
                    }}
                  >
                    Salvar
                  </Button>
                </ModalFooter>
              </>
            )
          }
        </ModalContent>
      </Modal>

      <Modal isOpen={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <ModalContent>
          {(onClose) =>
            confirm && (
              <>
                <ModalHeader>{confirm.ativo ? 'Desativar indicador' : 'Ativar indicador'}</ModalHeader>
                <ModalBody>
                  {confirm.ativo
                    ? 'Resultados existentes permanecem, mas o indicador sai das análises ativas.'
                    : 'O indicador volta a aparecer nas análises.'}{' '}
                  <strong>{confirm.nome}</strong>
                </ModalBody>
                <ModalFooter>
                  <Button variant="light" onPress={onClose}>
                    Cancelar
                  </Button>
                  <Button
                    color="warning"
                    onPress={() => {
                      setActive(confirm.id, !confirm.ativo);
                      onClose();
                    }}
                  >
                    Confirmar
                  </Button>
                </ModalFooter>
              </>
            )
          }
        </ModalContent>
      </Modal>
    </div>
  );
}

function Resumo({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <article className={`${obsCard} p-4`}>
      <p className={obsLabel}>{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">{hint}</p>
    </article>
  );
}
