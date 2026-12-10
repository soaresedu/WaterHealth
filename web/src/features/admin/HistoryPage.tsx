import { useMemo, useState } from 'react';
import { Input, Select, SelectItem, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@heroui/react';
import { useHydroStore } from '../../mocks/store';
import { formatDateTimeBr } from '../../lib/format';

export function HistoryPage() {
  const audit = useHydroStore((s) => s.audit);
  const [usuario, setUsuario] = useState('todos');
  const [entidade, setEntidade] = useState('todas');
  const [acao, setAcao] = useState('todas');
  const [de, setDe] = useState('');
  const [ate, setAte] = useState('');

  const usuarios = [...new Set(audit.map((a) => a.usuario))];
  const entidades = [...new Set(audit.map((a) => a.entidade))];
  const acoes = [...new Set(audit.map((a) => a.acao))];

  const rows = useMemo(
    () =>
      audit.filter((a) => {
        if (usuario !== 'todos' && a.usuario !== usuario) return false;
        if (entidade !== 'todas' && a.entidade !== entidade) return false;
        if (acao !== 'todas' && a.acao !== acao) return false;
        const day = a.data.slice(0, 10);
        if (de && day < de) return false;
        if (ate && day > ate) return false;
        return true;
      }),
    [audit, usuario, entidade, acao, de, ate]
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <Select label="Usuário" selectedKeys={[usuario]} onSelectionChange={(k) => setUsuario(String([...k][0] ?? 'todos'))} items={[{ key: 'todos', label: 'Todos' }, ...usuarios.map((u) => ({ key: u, label: u }))]}>
          {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
        </Select>
        <Select label="Entidade" selectedKeys={[entidade]} onSelectionChange={(k) => setEntidade(String([...k][0] ?? 'todas'))} items={[{ key: 'todas', label: 'Todas' }, ...entidades.map((u) => ({ key: u, label: u }))]}>
          {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
        </Select>
        <Select label="Tipo" selectedKeys={[acao]} onSelectionChange={(k) => setAcao(String([...k][0] ?? 'todas'))} items={[{ key: 'todas', label: 'Todos' }, ...acoes.map((u) => ({ key: u, label: u }))]}>
          {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
        </Select>
        <Input label="De" type="date" value={de} onValueChange={setDe} />
        <Input label="Até" type="date" value={ate} onValueChange={setAte} />
      </div>
      <Table aria-label="Histórico" removeWrapper>
        <TableHeader>
          <TableColumn>Data</TableColumn>
          <TableColumn>Usuário</TableColumn>
          <TableColumn>Entidade</TableColumn>
          <TableColumn>Ação</TableColumn>
          <TableColumn>Resumo</TableColumn>
        </TableHeader>
        <TableBody emptyContent="Nenhuma alteração neste filtro.">
          {rows.map((a) => (
            <TableRow key={a.id}>
              <TableCell>{formatDateTimeBr(a.data)}</TableCell>
              <TableCell>{a.usuario}</TableCell>
              <TableCell>{a.entidade}</TableCell>
              <TableCell>{a.acao}</TableCell>
              <TableCell>{a.resumo}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
