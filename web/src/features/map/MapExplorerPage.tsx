import { useMemo, useState } from 'react';
import { Select, SelectItem } from '@heroui/react';
import { PointsMap } from '../../components/map/PointsMap';
import { obsCard, obsLabel } from '../../components/ui/surface';
import { SIGNIFICADO_CATEGORIA } from '../public/leituraPublica';
import {
  CATEGORIA_COR,
  CATEGORIA_LABEL,
  textoVazio,
  useQualidadePublica,
  type CategoriaCetesb,
} from '../public/qualidadePublica';

const CATEGORIAS = Object.keys(CATEGORIA_LABEL) as CategoriaCetesb[];

export function MapExplorerPage() {
  const { data, isLoading, isError } = useQualidadePublica();
  const [rio, setRio] = useState('todos');
  const [pontoId, setPontoId] = useState('todos');
  const [categoria, setCategoria] = useState('todas');

  const rios = useMemo(
    () => [...new Set((data?.pontos ?? []).map((p) => p.rio).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [data]
  );

  const pontos = useMemo(() => {
    return (data?.pontos ?? [])
      .filter((p) => rio === 'todos' || p.rio === rio)
      .filter((p) => pontoId === 'todos' || String(p.pontoId) === pontoId)
      .filter((p) => categoria === 'todas' || p.categoria === categoria);
  }, [data, rio, pontoId, categoria]);

  const aviso = textoVazio(isError, !isLoading && (data?.pontos.length ?? 0) === 0);
  if (isLoading) return <p className={`${obsCard} px-5 py-8 text-sm text-slate-500`}>Calculando os índices das coletas…</p>;
  if (aviso || !data) return <p className={`${obsCard} px-5 py-8 text-sm text-slate-600`}>{aviso}</p>;

  return (
    <div className="space-y-4">
      <div>
        <p className={obsLabel}>Última coleta de cada ponto</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">Mapa dos pontos</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          A cor marca a condição geral da coleta mais recente. Onde não há coordenada, o ponto fica de fora do mapa e
          continua na lista abaixo.
        </p>
      </div>

      <section className={`${obsCard} grid gap-3 p-3 md:grid-cols-3`}>
        <Select
          label="Rio"
          size="sm"
          selectedKeys={[rio]}
          onSelectionChange={(k) => setRio(String([...k][0] ?? 'todos'))}
          items={[{ key: 'todos', label: 'Todos' }, ...rios.map((r) => ({ key: r, label: r }))]}
        >
          {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
        </Select>
        <Select
          label="Ponto"
          size="sm"
          selectedKeys={[pontoId]}
          onSelectionChange={(k) => setPontoId(String([...k][0] ?? 'todos'))}
          items={[
            { pontoId: 'todos', identificador: 'Todos' },
            ...data.pontos.map((p) => ({ pontoId: String(p.pontoId), identificador: p.identificador })),
          ]}
        >
          {(item) => <SelectItem key={item.pontoId}>{item.identificador}</SelectItem>}
        </Select>
        <Select
          label="Condição geral"
          size="sm"
          selectedKeys={[categoria]}
          onSelectionChange={(k) => setCategoria(String([...k][0] ?? 'todas'))}
          items={[{ key: 'todas', label: 'Todas' }, ...CATEGORIAS.map((c) => ({ key: c, label: CATEGORIA_LABEL[c] }))]}
        >
          {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
        </Select>
      </section>

      <section className={`${obsCard} overflow-hidden`}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
          <p className="text-sm text-slate-600">{pontos.length} pontos no filtro</p>
          {CATEGORIAS.map((c) => (
            <span key={c} className="inline-flex items-center gap-1.5 text-xs text-slate-600">
              <span className="h-2 w-2 rounded-full" style={{ background: CATEGORIA_COR[c] }} />
              {CATEGORIA_LABEL[c]}
            </span>
          ))}
        </div>
        <div className="h-[min(680px,calc(100vh-16rem))] min-h-[420px]">
          <PointsMap pontos={pontos} className="h-full" />
        </div>
      </section>

      <ul className={`${obsCard} grid gap-3 p-5 sm:grid-cols-2`}>
        {CATEGORIAS.map((c) => (
          <li key={c} className="flex gap-2 text-sm text-slate-600">
            <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CATEGORIA_COR[c] }} />
            <span>
              <span className="font-medium text-slate-800">{CATEGORIA_LABEL[c]}. </span>
              {SIGNIFICADO_CATEGORIA[c]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
