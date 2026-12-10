import { classifyPh } from '../../lib/quality';

const PREFERRED_COLS = [
  'ponto',
  'rio',
  'data',
  'lat',
  'lng',
  'ph',
  'turbidez',
  'od',
  'dbo',
  'coliformes',
  'temperatura',
  'solidos_totais',
];

export function PreviewTable({ rows }: { rows: Array<Record<string, unknown>> }) {
  const cols = PREFERRED_COLS.filter((col) =>
    rows.some((r) => r[col] != null && r[col] !== '')
  );
  const extra = Object.keys(rows[0] ?? {}).filter((k) => !cols.includes(k));
  const allCols = [...cols, ...extra];

  if (!allCols.length) {
    return <p className="text-sm text-[var(--color-muted)]">Nenhuma linha no preview.</p>;
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b text-left text-[var(--color-muted)]">
          {allCols.map((col) => (
            <th key={col} className="py-2 pr-4">
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-b border-slate-100">
            {allCols.map((col) => {
              const ph = col === 'ph' ? Number(row.ph) : NaN;
              const phCls =
                col === 'ph' && !Number.isNaN(ph) && classifyPh(ph) === 'alerta'
                  ? 'bg-red-50'
                  : col === 'ph'
                    ? 'bg-green-50'
                    : '';
              return (
                <td key={col} className={`py-2 pr-4 ${phCls}`}>
                  {String(row[col] ?? '')}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
