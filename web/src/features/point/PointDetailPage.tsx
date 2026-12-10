import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Select, SelectItem } from '@heroui/react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PointsMap } from '../../components/map/PointsMap';
import { obsCard, obsLabel } from '../../components/ui/surface';
import { formatDateBr, formatNumberBr } from '../../lib/format';
import {
  AVISO_CLASSE,
  LEITURA_CLASSE,
  LEITURA_NOTA,
  SIGNIFICADO_CATEGORIA,
  significadoParametro,
  textoAlerta,
} from '../public/leituraPublica';
import { CATEGORIA_COR, CATEGORIA_LABEL, textoVazio, useQualidadePublica } from '../public/qualidadePublica';

export function PointDetailPage() {
  const { id } = useParams();
  const { data, isLoading, isError } = useQualidadePublica();
  const coletas = useMemo(
    () => (data?.coletas ?? []).filter((c) => String(c.pontoId) === id).sort((a, b) => a.data.localeCompare(b.data)),
    [data, id]
  );
  const ultima = coletas[coletas.length - 1];
  const parametros = ultima?.parametros ?? [];
  const [chave, setChave] = useState('');
  const selecionada = chave || parametros[0]?.chave || '';

  const aviso = textoVazio(isError, !isLoading && !data);
  if (isLoading) return <p className={`${obsCard} px-5 py-8 text-sm text-slate-500`}>Calculando os índices das coletas…</p>;
  if (aviso || !data) return <p className={`${obsCard} px-5 py-8 text-sm text-slate-600`}>{aviso}</p>;
  if (!ultima) {
    return (
      <div className={`${obsCard} space-y-2 px-5 py-8 text-sm`}>
        <p>Não há coleta calculada para este ponto.</p>
        <Link to="/mapa" className="font-medium text-[#1a5f7a]">
          Voltar ao mapa
        </Link>
      </div>
    );
  }

  const serieIqa = coletas.filter((c) => c.iqa != null).map((c) => ({ data: c.data, iqa: c.iqa }));
  const serieParametro = coletas
    .map((c) => {
      const p = c.parametros.find((item) => item.chave === selecionada);
      return p ? { data: c.data, valor: p.valor } : null;
    })
    .filter((row): row is { data: string; valor: number } => row != null);
  const cor = ultima.categoria ? CATEGORIA_COR[ultima.categoria] : '#64748b';

  return (
    <div className="space-y-5">
      <div>
        <Link to="/" className="text-xs font-medium text-[#1a5f7a]">
          Observatório
        </Link>
        <p className={`${obsLabel} mt-2`}>{ultima.rio || 'Rio não informado'}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{ultima.identificador}</h1>
        <p className="mt-1 text-sm text-slate-500">Última coleta em {formatDateBr(ultima.data)}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className={`${obsCard} p-5`}>
          <p className={obsLabel}>Condição geral da coleta</p>
          <p className="mt-2 text-4xl font-semibold tracking-tight" style={{ color: cor }}>
            {formatNumberBr(ultima.iqa, 1)}
          </p>
          {ultima.categoria && (
            <p className="mt-1 text-sm font-medium" style={{ color: cor }}>
              {CATEGORIA_LABEL[ultima.categoria]}. {SIGNIFICADO_CATEGORIA[ultima.categoria]}
            </p>
          )}
          {!ultima.categoria && <p className="mt-1 text-sm text-slate-600">Sem nota: falta alguma medição da conta.</p>}
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{LEITURA_NOTA}</p>
          {ultima.parametrosAusentes.length > 0 && (
            <p className="mt-2 text-xs text-slate-500">Medições ausentes: {ultima.parametrosAusentes.join(', ')}</p>
          )}
        </article>
        <article className={`${obsCard} p-5`}>
          <p className={obsLabel}>Classe em que a coleta ainda cabe</p>
          {ultima.conamaClasse ? (
            <>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{LEITURA_CLASSE[ultima.conamaClasse].titulo}</p>
              <p className="mt-2 text-sm text-slate-700">{LEITURA_CLASSE[ultima.conamaClasse].encaixa}</p>
              <p className="mt-2 text-sm text-slate-700">{LEITURA_CLASSE[ultima.conamaClasse].usos}</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-700">Não há parâmetros suficientes para comparar com as classes.</p>
          )}
          <p className="mt-3 text-xs text-slate-500">{AVISO_CLASSE}</p>
        </article>
      </div>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">O que foi medido</h2>
          <p className="text-sm text-slate-500">
            Cada cartão explica a medição. “Pede atenção” significa que o valor saiu do limite da classe 2. Estar na
            referência não quer dizer que a água sirva para beber.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {parametros.map((p) => (
            <article key={p.chave} className={`${obsCard} p-4`}>
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-slate-900">{p.nome}</p>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                    p.status === 'Alerta' ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800'
                  }`}
                >
                  {p.status === 'Alerta' ? 'Pede atenção' : 'Na referência'}
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                {formatNumberBr(p.valor, 2)}
                <span className="ml-1 text-base font-normal text-slate-500">{p.unidade}</span>
              </p>
              <p className="mt-2 text-sm text-slate-600">{significadoParametro(p.chave)}</p>
              <p className="mt-1 text-xs text-slate-500">{textoAlerta(p.chave, p.status)}</p>
              <p className="mt-1 text-xs text-slate-500">
                {p.nota == null
                  ? 'Esta medição não entra com nota própria na condição geral.'
                  : `Na conta da nota geral, este item ficou com ${formatNumberBr(p.nota, 1)} de 100.`}
              </p>
            </article>
          ))}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <article className={`${obsCard} p-5`}>
          <h2 className="text-lg font-semibold text-slate-900">Nota ao longo das coletas</h2>
          <p className="mb-3 text-sm text-slate-500">
            Cada ponto é uma coleta. A escala vai de 0 a 100 e, quanto mais alto, melhor a condição geral.
          </p>
          {serieIqa.length === 0 ? (
            <p className="text-sm text-slate-500">Nenhuma coleta deste ponto teve os oito parâmetros do índice.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={serieIqa}>
                  <CartesianGrid stroke="#e8eef5" vertical={false} />
                  <XAxis dataKey="data" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={32} />
                  <Tooltip />
                  <Line type="monotone" dataKey="iqa" stroke="#157a96" strokeWidth={2.4} dot={{ r: 3, fill: '#157a96' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>
        {ultima.latitude != null && ultima.longitude != null ? (
          <article className={`${obsCard} overflow-hidden`}>
            <div className="px-5 pt-5">
              <h2 className="text-lg font-semibold text-slate-900">Local do ponto</h2>
              <p className="text-sm text-slate-500">Coordenada registrada na coleta.</p>
            </div>
            <div className="mt-3 h-64">
              <PointsMap pontos={[ultima]} className="h-full" />
            </div>
          </article>
        ) : (
          <article className={`${obsCard} flex items-center p-5 text-sm text-slate-500`}>
            Esta coleta não traz coordenada para o mapa.
          </article>
        )}
      </div>

      <article className={`${obsCard} p-5`}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Histórico da medição</h2>
            <p className="text-sm text-slate-500">{significadoParametro(selecionada)}</p>
          </div>
          <Select
            label="Parâmetro"
            size="sm"
            className="min-w-48"
            selectedKeys={selecionada ? [selecionada] : []}
            onSelectionChange={(k) => setChave(String([...k][0] ?? selecionada))}
            items={parametros}
          >
            {(item) => <SelectItem key={item.chave}>{item.nome}</SelectItem>}
          </Select>
        </div>
        {serieParametro.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">Esse parâmetro não aparece nas coletas do ponto.</p>
        ) : (
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={serieParametro}>
                <CartesianGrid stroke="#e8eef5" vertical={false} />
                <XAxis dataKey="data" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={40} />
                <Tooltip />
                <Line type="monotone" dataKey="valor" stroke="#0369a1" strokeWidth={2.4} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </article>
    </div>
  );
}
