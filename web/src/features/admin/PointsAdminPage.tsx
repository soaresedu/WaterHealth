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
import type { Point } from '../../mocks/domain';
import { coletaCount } from '../../mocks/selectors';

const blank = (): Point => ({
  id: `pt-${Math.random().toString(36).slice(2, 7)}`,
  codigo: '',
  nome: '',
  regiao: '',
  municipio: '',
  latitude: 0,
  longitude: 0,
  descricao: '',
  ativo: true,
});

export function PointsAdminPage() {
  const points = useHydroStore((s) => s.points);
  const samples = useHydroStore((s) => s.samples);
  const save = useHydroStore((s) => s.savePoint);
  const setActive = useHydroStore((s) => s.setPointActive);
  const [editing, setEditing] = useState<Point | null>(null);
  const [confirm, setConfirm] = useState<Point | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button color="primary" onPress={() => setEditing(blank())}>Novo ponto</Button>
      </div>
      <Table aria-label="Pontos" removeWrapper>
        <TableHeader>
          <TableColumn>Código</TableColumn>
          <TableColumn>Nome</TableColumn>
          <TableColumn>Região</TableColumn>
          <TableColumn>Município</TableColumn>
          <TableColumn>Latitude</TableColumn>
          <TableColumn>Longitude</TableColumn>
          <TableColumn>Coletas</TableColumn>
          <TableColumn>Status</TableColumn>
          <TableColumn>Ações</TableColumn>
        </TableHeader>
        <TableBody>
          {points.map((p) => (
            <TableRow key={p.id}>
              <TableCell>{p.codigo}</TableCell>
              <TableCell>{p.nome}</TableCell>
              <TableCell>{p.regiao}</TableCell>
              <TableCell>{p.municipio}</TableCell>
              <TableCell>{p.latitude}</TableCell>
              <TableCell>{p.longitude}</TableCell>
              <TableCell>{coletaCount(samples, p.id)}</TableCell>
              <TableCell>
                <Chip size="sm" variant="flat" color={p.ativo ? 'success' : 'default'}>{p.ativo ? 'Ativo' : 'Inativo'}</Chip>
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button size="sm" variant="light" onPress={() => setEditing(p)}>Editar</Button>
                  <Button size="sm" variant="light" onPress={() => setConfirm(p)}>{p.ativo ? 'Desativar' : 'Ativar'}</Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Modal isOpen={!!editing} onOpenChange={(o) => !o && setEditing(null)} size="lg">
        <ModalContent>
          {(onClose) =>
            editing && (
              <>
                <ModalHeader>Ponto de coleta</ModalHeader>
                <ModalBody className="gap-3">
                  <Input label="Código" value={editing.codigo} onValueChange={(codigo) => setEditing({ ...editing, codigo })} />
                  <Input label="Nome" value={editing.nome} onValueChange={(nome) => setEditing({ ...editing, nome })} />
                  <Input label="Região" value={editing.regiao} onValueChange={(regiao) => setEditing({ ...editing, regiao })} />
                  <Input label="Município" value={editing.municipio} onValueChange={(municipio) => setEditing({ ...editing, municipio })} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input label="Latitude" type="number" value={String(editing.latitude)} onValueChange={(v) => setEditing({ ...editing, latitude: Number(v) })} />
                    <Input label="Longitude" type="number" value={String(editing.longitude)} onValueChange={(v) => setEditing({ ...editing, longitude: Number(v) })} />
                  </div>
                  <Textarea label="Descrição" value={editing.descricao} onValueChange={(descricao) => setEditing({ ...editing, descricao })} />
                  <Switch isSelected={editing.ativo} onValueChange={(ativo) => setEditing({ ...editing, ativo })}>Ativo</Switch>
                </ModalBody>
                <ModalFooter>
                  <Button variant="light" onPress={onClose}>Cancelar</Button>
                  <Button color="primary" isDisabled={!editing.codigo || !editing.nome} onPress={() => { save(editing); onClose(); }}>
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
                <ModalBody>
                  {confirm.ativo ? 'Desativar' : 'Ativar'} o ponto {confirm.codigo}?
                </ModalBody>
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
