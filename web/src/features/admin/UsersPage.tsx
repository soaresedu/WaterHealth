import { useState } from 'react';
import {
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
} from '@heroui/react';
import { useHydroStore } from '../../mocks/store';
import type { AdminUser, UserRole } from '../../mocks/domain';
import { formatDateTimeBr } from '../../lib/format';

const PERFIS: { key: UserRole; label: string }[] = [
  { key: 'administrador', label: 'Administrador' },
  { key: 'operador', label: 'Operador' },
];

export function UsersPage() {
  const users = useHydroStore((s) => s.users);
  const save = useHydroStore((s) => s.saveUser);
  const setActive = useHydroStore((s) => s.setUserActive);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [confirm, setConfirm] = useState<AdminUser | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          color="primary"
          onPress={() =>
            setEditing({
              id: `u-${Math.random().toString(36).slice(2, 7)}`,
              nome: '',
              email: '',
              perfil: 'operador',
              ativo: true,
              ultimoAcesso: new Date().toISOString(),
            })
          }
        >
          Novo usuário
        </Button>
      </div>
      <Table aria-label="Usuários" removeWrapper>
        <TableHeader>
          <TableColumn>Nome</TableColumn>
          <TableColumn>E-mail</TableColumn>
          <TableColumn>Perfil</TableColumn>
          <TableColumn>Status</TableColumn>
          <TableColumn>Último acesso</TableColumn>
          <TableColumn>Ações</TableColumn>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell>{u.nome}</TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell>{u.perfil === 'administrador' ? 'Administrador' : 'Operador'}</TableCell>
              <TableCell>
                <Chip size="sm" variant="flat" color={u.ativo ? 'success' : 'default'}>{u.ativo ? 'Ativo' : 'Inativo'}</Chip>
              </TableCell>
              <TableCell>{formatDateTimeBr(u.ultimoAcesso)}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button size="sm" variant="light" onPress={() => setEditing(u)}>Editar</Button>
                  <Button size="sm" variant="light" onPress={() => setConfirm(u)}>{u.ativo ? 'Desativar' : 'Ativar'}</Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Modal isOpen={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <ModalContent>
          {(onClose) =>
            editing && (
              <>
                <ModalHeader>Usuário</ModalHeader>
                <ModalBody className="gap-3">
                  <Input label="Nome" value={editing.nome} onValueChange={(nome) => setEditing({ ...editing, nome })} />
                  <Input label="E-mail" type="email" value={editing.email} onValueChange={(email) => setEditing({ ...editing, email })} />
                  <Select
                    label="Perfil"
                    selectedKeys={[editing.perfil]}
                    onSelectionChange={(k) => setEditing({ ...editing, perfil: String([...k][0]) as UserRole })}
                    items={PERFIS}
                  >
                    {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
                  </Select>
                  <Switch isSelected={editing.ativo} onValueChange={(ativo) => setEditing({ ...editing, ativo })}>Ativo</Switch>
                </ModalBody>
                <ModalFooter>
                  <Button variant="light" onPress={onClose}>Cancelar</Button>
                  <Button color="primary" isDisabled={!editing.nome || !editing.email} onPress={() => { save(editing); onClose(); }}>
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
                <ModalHeader>Confirmar</ModalHeader>
                <ModalBody>{confirm.ativo ? 'Desativar' : 'Ativar'} {confirm.nome}?</ModalBody>
                <ModalFooter>
                  <Button variant="light" onPress={onClose}>Cancelar</Button>
                  <Button color="warning" onPress={() => { setActive(confirm.id, !confirm.ativo); onClose(); }}>Confirmar</Button>
                </ModalFooter>
              </>
            )
          }
        </ModalContent>
      </Modal>
    </div>
  );
}
