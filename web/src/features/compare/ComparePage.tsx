import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Card,
  CardBody,
  Button,
  Select,
  SelectItem,
  Input,
  Checkbox,
  Chip,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Alert,
} from '@heroui/react';
import { Search, BarChart3 } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { CLASSIFICACAO_LABEL, type QualityClass } from '../../lib/quality';
import { formatNumberBr } from '../../lib/format';
import { ptBR } from '../../i18n/pt-BR';
import { QueryState } from '../../components/common/QueryState';

interface Rio {
  id: number;
  nome: string;
  slug: string;
}

interface PontoOpcao {
  id: number;
  identificador: string;
  rioId: number;
  rioNome: string;
  label: string;
}

interface ComparativoData {
  pontos: Array<{
    pontoId: number;
    identificador: string;
    rioNome: string;
    notaGeral: number;
    classificacao: QualityClass;
    classificacaoLabel: string;
    parametros: Array<{ chave: string; nome: string; valor: number }>;
  }>;
  parametros: string[];
}

const CORES = ['#1a5f7a', '#0d9488', '#d97706', '#dc2626', '#6366f1', '#0891b2'];
const MIN_COMPARE = 2;
const MAX_COMPARE = 6;
const ALL_RIOS = '';

export function ComparePage() {
  const [rioFilter, setRioFilter] = useState(ALL_RIOS);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [activeIds, setActiveIds] = useState<number[] | null>(null);

  const { data: riosPayload, isLoading: loadingRios, isError: riosError, error: riosFetchError } =
    useQuery({
      queryKey: ['dashboard-rios'],
      queryFn: () => apiFetch<Rio[]>('/api/dashboard/rios'),
      staleTime: 120_000,
    });

  const {
    data: opcoes,
    isLoading: loadingOpcoes,
    isError: opcoesError,
    error: opcoesFetchError,
  } = useQuery({
    queryKey: ['comparativo-opcoes', rioFilter],
    queryFn: () => {
      const q = rioFilter ? `?rioId=${encodeURIComponent(rioFilter)}` : '';
      return apiFetch<PontoOpcao[]>(`/api/comparativo/opcoes${q}`);
    },
    staleTime: 60_000,
  });

  const {
    data,
    isFetching: loadingComparativo,
    isError: comparativoError,
    error: comparativoFetchError,
  } = useQuery({
    queryKey: ['comparativo', activeIds],
    queryFn: () =>
      apiFetch<ComparativoData>(
        `/api/comparativo?pontoIds=${activeIds!.map(String).join(',')}`
      ),
    enabled: !!activeIds && activeIds.length >= MIN_COMPARE,
  });

  const rios = riosPayload ?? [];
  const opcoesMap = useMemo(() => new Map((opcoes ?? []).map((o) => [o.id, o])), [opcoes]);

  const rioSelectItems = useMemo(
    () => [
      { key: ALL_RIOS, label: ptBR.comparativo.todosRios },
      ...rios.map((r) => ({ key: String(r.id), label: r.nome })),
    ],
    [rios]
  );

  const filteredOpcoes = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = opcoes ?? [];
    if (!term) return list;
    return list.filter(
      (o) =>
        o.identificador.toLowerCase().includes(term) ||
        o.rioNome.toLowerCase().includes(term) ||
        o.label.toLowerCase().includes(term)
    );
  }, [opcoes, search]);

  const groupedOpcoes = useMemo(() => {
    if (rioFilter) return [{ rioNome: null as string | null, items: filteredOpcoes }];
    const groups = new Map<string, PontoOpcao[]>();
    for (const o of filteredOpcoes) {
      const key = o.rioNome;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(o);
    }
    return [...groups.entries()].map(([rioNome, items]) => ({ rioNome, items }));
  }, [filteredOpcoes, rioFilter]);

  const togglePonto = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else if (next.size < MAX_COMPARE) {
        next.add(id);
      }
      return next;
    });
  };

  const removeSelected = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleCompare = () => {
    if (selectedIds.size >= MIN_COMPARE) {
      setActiveIds([...selectedIds]);
    }
  };

  const chartData = (data?.parametros ?? []).slice(0, 8).map((chave) => {
    const row: Record<string, string | number> = {
      parametro: data?.pontos[0]?.parametros.find((p) => p.chave === chave)?.nome ?? chave,
    };
    data?.pontos.forEach((p) => {
      const par = p.parametros.find((x) => x.chave === chave);
      row[p.identificador] = par?.valor ?? 0;
    });
    return row;
  });

  const canCompare = selectedIds.size >= MIN_COMPARE && !loadingComparativo;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{ptBR.comparativo.titulo}</h1>
        <p className="text-sm text-default-500">{ptBR.comparativo.subtitulo}</p>
      </div>

      <Card shadow="sm">
        <CardBody className="gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label={ptBR.comparativo.filtrarRio}
              items={rioSelectItems}
              selectedKeys={rioFilter ? [rioFilter] : [ALL_RIOS]}
              onSelectionChange={(keys) => {
                const key = [...keys][0];
                setRioFilter(key === ALL_RIOS || !key ? ALL_RIOS : String(key));
                setSelectedIds(new Set());
                setActiveIds(null);
              }}
              isLoading={loadingRios}
              isDisabled={riosError}
            >
              {(item) => (
                <SelectItem key={item.key} textValue={item.label}>
                  {item.label}
                </SelectItem>
              )}
            </Select>

            <Input
              label={ptBR.comparativo.buscarPonto}
              placeholder={ptBR.comparativo.buscarPlaceholder}
              value={search}
              onValueChange={setSearch}
              startContent={<Search className="size-4 text-default-400" />}
              isClearable
              onClear={() => setSearch('')}
            />
          </div>

          {riosError && (
            <QueryState error={riosFetchError instanceof Error ? riosFetchError : new Error(String(riosFetchError))} />
          )}

          {opcoesError && (
            <QueryState error={opcoesFetchError instanceof Error ? opcoesFetchError : new Error(String(opcoesFetchError))} />
          )}

          {!opcoesError && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-default-500">
                  {ptBR.comparativo.selecionados
                    .replace('{n}', String(selectedIds.size))
                    .replace('{max}', String(MAX_COMPARE))}
                </p>
                {selectedIds.size > 0 && (
                  <Button
                    size="sm"
                    variant="light"
                    onPress={() => {
                      setSelectedIds(new Set());
                      setActiveIds(null);
                    }}
                  >
                    {ptBR.comparativo.limparSelecao}
                  </Button>
                )}
              </div>

              {selectedIds.size > 0 && (
                <div className="flex flex-wrap gap-2">
                  {[...selectedIds].map((id) => {
                    const o = opcoesMap.get(id);
                    if (!o) return null;
                    return (
                      <Chip
                        key={id}
                        onClose={() => removeSelected(id)}
                        variant="flat"
                        color="primary"
                        size="sm"
                      >
                        {rioFilter ? o.identificador : `${o.identificador} · ${o.rioNome}`}
                      </Chip>
                    );
                  })}
                </div>
              )}

              <div className="max-h-72 overflow-y-auto rounded-lg border border-default-200">
                {loadingOpcoes ? (
                  <QueryState loading />
                ) : filteredOpcoes.length === 0 ? (
                  <div className="p-6">
                    <QueryState empty emptyMessage={ptBR.comparativo.semPontos} />
                  </div>
                ) : (
                  <div className="divide-y divide-default-100">
                    {groupedOpcoes.map(({ rioNome, items }) => (
                      <div key={rioNome ?? 'all'}>
                        {rioNome && (
                          <div className="sticky top-0 z-10 bg-default-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-default-500">
                            {rioNome}
                          </div>
                        )}
                        {items.map((o) => {
                          const checked = selectedIds.has(o.id);
                          const disabled = !checked && selectedIds.size >= MAX_COMPARE;
                          return (
                            <label
                              key={o.id}
                              className={`flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-default-50 ${
                                disabled ? 'cursor-not-allowed opacity-50' : ''
                              } ${checked ? 'bg-primary-50/40' : ''}`}
                            >
                              <Checkbox
                                isSelected={checked}
                                isDisabled={disabled}
                                onValueChange={() => togglePonto(o.id)}
                                aria-label={o.label}
                              />
                              <span className="min-w-0 flex-1">
                                <span className="font-medium">{o.identificador}</span>
                                {!rioFilter && (
                                  <span className="ml-2 text-sm text-default-400">{o.rioNome}</span>
                                )}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  color="primary"
                  startContent={<BarChart3 className="size-4" />}
                  onPress={handleCompare}
                  isDisabled={!canCompare}
                  isLoading={loadingComparativo}
                >
                  {ptBR.comparativo.comparar}
                </Button>
                {selectedIds.size > 0 && selectedIds.size < MIN_COMPARE && (
                  <p className="text-sm text-warning">{ptBR.comparativo.minimoPontos}</p>
                )}
              </div>
            </>
          )}
        </CardBody>
      </Card>

      {activeIds && activeIds.length >= MIN_COMPARE && !loadingComparativo && comparativoError && (
        <QueryState
          error={
            comparativoFetchError instanceof Error
              ? comparativoFetchError
              : new Error(String(comparativoFetchError))
          }
        />
      )}

      {activeIds && activeIds.length >= MIN_COMPARE && !loadingComparativo && data && data.pontos.length === 0 && (
        <Alert color="warning" variant="flat" title={ptBR.comparativo.semResultados} />
      )}

      {data && data.pontos.length > 0 && (
        <>
          <Card shadow="sm">
            <CardBody className="gap-4">
              <h2 className="text-lg font-semibold">{ptBR.comparativo.resumoNotas}</h2>
              <Table removeWrapper aria-label={ptBR.comparativo.resumoNotas}>
                <TableHeader>
                  <TableColumn>{ptBR.comparativo.colPonto}</TableColumn>
                  <TableColumn>{ptBR.comparativo.colRio}</TableColumn>
                  <TableColumn>{ptBR.comparativo.colNota}</TableColumn>
                  <TableColumn>{ptBR.comparativo.colClassificacao}</TableColumn>
                  <TableColumn>{''}</TableColumn>
                </TableHeader>
                <TableBody>
                  {data.pontos.map((p, i) => (
                    <TableRow key={p.pontoId}>
                      <TableCell>
                        <span
                          className="mr-2 inline-block size-2.5 rounded-full"
                          style={{ backgroundColor: CORES[i % CORES.length] }}
                        />
                        {p.identificador}
                      </TableCell>
                      <TableCell>{p.rioNome}</TableCell>
                      <TableCell>{formatNumberBr(p.notaGeral, 1)}</TableCell>
                      <TableCell>{CLASSIFICACAO_LABEL[p.classificacao]}</TableCell>
                      <TableCell>
                        <Button
                          as={Link}
                          to={`/pontos/${p.pontoId}`}
                          size="sm"
                          variant="light"
                          color="primary"
                        >
                          {ptBR.comparativo.verDetalhe}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardBody>
          </Card>

          <Card shadow="sm">
            <CardBody>
              <h2 className="mb-4 text-lg font-semibold">{ptBR.comparativo.graficoParametros}</h2>
              <ResponsiveContainer width="100%" height={360}>
                <BarChart data={chartData}>
                  <XAxis
                    dataKey="parametro"
                    tick={{ fontSize: 10 }}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis />
                  <Tooltip formatter={(v) => formatNumberBr(Number(v ?? 0))} />
                  <Legend />
                  {data.pontos.map((p, i) => (
                    <Bar
                      key={p.pontoId}
                      dataKey={p.identificador}
                      fill={CORES[i % CORES.length]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>
        </>
      )}
    </div>
  );
}
