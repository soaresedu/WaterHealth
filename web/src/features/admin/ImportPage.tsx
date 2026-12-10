import { useState } from 'react';
import { Alert, Button, Card, CardBody, Chip, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@heroui/react';
import { FileSpreadsheet, Upload } from 'lucide-react';
import { useHydroStore } from '../../mocks/store';

type Preview = {
  name: string;
  headers: string[];
  rows: string[][];
  errors: { linha: number; msg: string }[];
};

const CLEAN: Preview = {
  name: 'campanha_valida.csv',
  headers: ['PONTO', 'DATA', 'PH', 'TURBIDEZ', 'OD', 'DBO'],
  rows: [
    ['TIET-01', '2026-11-01', '6.8', '28', '6.4', '4.2'],
    ['PARA-01', '2026-11-01', '7.1', '12', '7.8', '2.1'],
  ],
  errors: [],
};

const DIRTY: Preview = {
  name: 'campanha_com_erros.csv',
  headers: ['PONTO', 'DATA', 'PH', 'TURBIDEZ', 'XYZ'],
  rows: [
    ['TIET-01', '2026-11-01', 'abc', '30', '1'],
    ['TIET-02', '32/13/2026', '7.0', '20', '1'],
    ['PARA-01', '2026-11-01', '7.2', '11', '4'],
  ],
  errors: [
    { linha: 18, msg: 'PH inválido: abc' },
    { linha: 42, msg: 'Data inválida' },
    { linha: 73, msg: 'Indicador não cadastrado: XYZ' },
  ],
};

const STEPS = ['Selecionar arquivo', 'Validar estrutura', 'Conferir dados', 'Confirmar'];

export function ImportPage() {
  const confirmImport = useHydroStore((s) => s.confirmImport);
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<Preview | null>(null);
  const [done, setDone] = useState(false);

  const load = (preview: Preview) => {
    setFile(preview);
    setDone(false);
    setStep(1);
  };

  const blocking = (file?.errors.length ?? 0) > 0;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <ol className="grid gap-2 sm:grid-cols-4">
        {STEPS.map((label, i) => (
          <li key={label} className={`rounded-lg border px-3 py-2 text-sm ${i === step ? 'border-primary bg-primary-50 text-primary' : 'border-slate-200 text-slate-500'}`}>
            <span className="mr-2 font-medium">{i + 1}</span>
            {label}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <Card shadow="sm">
          <CardBody className="items-center gap-4 py-10 text-center">
            <Upload className="h-8 w-8 text-primary" />
            <div>
              <p className="font-medium">Arraste a planilha ou escolha um arquivo de demonstração</p>
              <p className="mt-1 max-w-lg text-sm text-slate-500">
                PONTO e DATA são obrigatórios. As demais colunas são indicadores, identificados pelo código cadastrado.
              </p>
            </div>
            <div
              className="w-full max-w-lg rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-8"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                load(DIRTY);
              }}
            >
              Solte o arquivo aqui
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="flat" startContent={<FileSpreadsheet className="h-4 w-4" />} onPress={() => downloadTemplate()}>
                Baixar modelo de planilha
              </Button>
              <Button variant="bordered" onPress={() => load(DIRTY)}>Usar arquivo com erros</Button>
              <Button color="primary" onPress={() => load(CLEAN)}>Usar arquivo válido</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {step === 1 && file && (
        <Card shadow="sm">
          <CardBody className="gap-3">
            <p className="font-medium">Estrutura de {file.name}</p>
            <div className="flex flex-wrap gap-2">
              {file.headers.map((h) => (
                <Chip key={h} variant="flat" color={h === 'PONTO' || h === 'DATA' ? 'primary' : 'default'}>{h}</Chip>
              ))}
            </div>
            {file.headers.includes('XYZ') ? (
              <Alert color="warning" variant="flat" title="Coluna não reconhecida">XYZ não corresponde a um indicador cadastrado.</Alert>
            ) : (
              <Alert color="success" variant="flat" title="Estrutura válida">Colunas obrigatórias e indicadores conhecidos.</Alert>
            )}
            <div className="flex gap-2">
              <Button variant="light" onPress={() => setStep(0)}>Voltar</Button>
              <Button color="primary" onPress={() => setStep(2)}>Continuar</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {step === 2 && file && (
        <Card shadow="sm">
          <CardBody className="gap-3">
            <Table aria-label="Prévia" removeWrapper>
              <TableHeader>
                {file.headers.map((h) => (
                  <TableColumn key={h}>{h}</TableColumn>
                ))}
              </TableHeader>
              <TableBody>
                {file.rows.map((row, i) => (
                  <TableRow key={i}>
                    {row.map((cell, j) => (
                      <TableCell key={j}>{cell}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {blocking ? (
              <Alert color="danger" variant="flat" title={`${file.errors.length} problemas encontrados`}>
                <ul className="list-disc pl-4">
                  {file.errors.map((e) => (
                    <li key={e.linha}>Linha {e.linha}: {e.msg}</li>
                  ))}
                </ul>
              </Alert>
            ) : (
              <Alert color="success" variant="flat" title="Nenhum erro impeditivo" />
            )}
            <div className="flex gap-2">
              <Button variant="light" onPress={() => setStep(1)}>Voltar</Button>
              <Button color="primary" onPress={() => setStep(3)}>Continuar</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {step === 3 && file && (
        <Card shadow="sm">
          <CardBody className="gap-3">
            <p>{file.rows.length} linhas prontas em {file.name}.</p>
            {done && <Alert color="success" variant="flat" title="Importação registrada no histórico." />}
            <div className="flex gap-2">
              <Button variant="light" onPress={() => setStep(2)}>Voltar</Button>
              <Button
                color="primary"
                isDisabled={blocking || done}
                onPress={() => {
                  confirmImport(file.name, file.rows.length);
                  setDone(true);
                }}
              >
                Confirmar importação
              </Button>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function downloadTemplate() {
  const csv = 'PONTO,DATA,PH,TURBIDEZ,OD,DBO,COLI\nTIET-01,2026-11-01,7.1,18,6.8,3.2,400\n';
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'modelo-hydrometric.csv';
  a.click();
  URL.revokeObjectURL(url);
}
