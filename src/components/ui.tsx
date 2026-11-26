import { AlertTriangle, ChevronRight, Info, Lightbulb } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

/** Đầu trang: đường dẫn phân cấp, tiêu đề, câu dẫn. */
export function PageHeader({ title, lead, crumbs = [] }: { title: string; lead?: ReactNode; crumbs?: { to: string; label: string }[] }) {
  return (
    <div className="mb-8 border-b border-border pb-6">
      <nav aria-label="Đường dẫn" className="mb-3 flex flex-wrap items-center gap-1 text-sm text-muted-fg">
        <Link to="/">Trang chủ</Link>
        {crumbs.map((c) => (
          <span key={c.to} className="flex items-center gap-1">
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <Link to={c.to}>{c.label}</Link>
          </span>
        ))}
        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <span aria-current="page" className="text-fg">{title}</span>
      </nav>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      {lead && <p className="mt-3 max-w-prose text-lg text-muted-fg">{lead}</p>}
    </div>
  );
}

/** Một mục của trang. Có id để liên kết thẳng tới và để mục lục bên phải tự nhặt. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="mt-10 first:mt-0" aria-labelledby={id}>
      <h2 id={id} data-toc className="mb-4 text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

const CALLOUT = {
  info: { icon: Info, cls: 'border-ring/40 bg-ring/10', label: 'Cần biết' },
  tip: { icon: Lightbulb, cls: 'border-good/40 bg-good/10', label: 'Mẹo' },
  warn: { icon: AlertTriangle, cls: 'border-warn/50 bg-warn/10', label: 'Cẩn thận' },
} as const;
export function Callout({ kind = 'info', title, children }: { kind?: keyof typeof CALLOUT; title?: string; children: ReactNode }) {
  const c = CALLOUT[kind];
  const Icon = c.icon;
  return (
    <div role="note" className={`flex max-w-prose gap-3 rounded-lg border p-4 ${c.cls}`}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="space-y-1">
        <p className="font-heading font-semibold">{title || c.label}</p>
        <div className="space-y-2 text-[0.95rem]">{children}</div>
      </div>
    </div>
  );
}

export function Badge({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'primary' | 'good' | 'warn' | 'danger' }) {
  const cls = { muted: 'bg-muted text-muted-fg', primary: 'bg-primary/10 text-primary', good: 'bg-good/15 text-good', warn: 'bg-warn/15 text-warn', danger: 'bg-danger/15 text-danger' }[tone];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}

/** Ô số liệu nổi bật. */
export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <dt className="text-sm text-muted-fg">{label}</dt>
      <dd className="mt-1 font-heading text-2xl font-semibold tabular-nums">{value}</dd>
      {note && <p className="mt-1 text-sm text-muted-fg">{note}</p>}
    </div>
  );
}
export const StatGrid = ({ children }: { children: ReactNode }) => <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{children}</dl>;

export type Column<T> = { key: string; header: string; cell: (row: T) => ReactNode; sort?: (row: T) => number | string; align?: 'right'; className?: string };

/**
 * Bảng tra cứu: bấm tiêu đề cột để sắp xếp. Bảng rộng thì cuộn ngang trong khung của nó, trang không bị cuộn ngang.
 * `caption` dành cho trình đọc màn hình.
 */
export function DataTable<T>({ rows, columns, caption, rowKey, initialSort, empty = 'Không có dòng nào khớp.' }: { rows: T[]; columns: Column<T>[]; caption: string; rowKey: (row: T) => string; initialSort?: { key: string; dir: 1 | -1 }; empty?: string }) {
  const [sort, setSort] = useState(initialSort ?? null);
  const sorted = useMemo(() => {
    const col = sort && columns.find((c) => c.key === sort.key);
    if (!col?.sort) return rows;
    const get = col.sort;
    return [...rows].sort((a, b) => {
      const x = get(a),
        y = get(b);
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'vi')) * sort!.dir;
    });
  }, [rows, columns, sort]);
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card" role="region" aria-label={caption} tabIndex={0}>
      <table className="w-full min-w-max border-collapse text-left text-[0.95rem]">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-muted text-sm">
          <tr>
            {columns.map((c) => {
              const active = sort?.key === c.key;
              return (
                <th key={c.key} scope="col" aria-sort={active ? (sort!.dir === 1 ? 'ascending' : 'descending') : undefined} className={`whitespace-nowrap px-3 py-2 font-semibold ${c.align === 'right' ? 'text-right' : ''}`}>
                  {c.sort ? (
                    <button type="button" className="inline-flex min-h-[32px] items-center gap-1 hover:text-primary" onClick={() => setSort(active ? { key: c.key, dir: sort!.dir === 1 ? -1 : 1 } : { key: c.key, dir: 1 })}>
                      {c.header}
                      <span aria-hidden className={active ? '' : 'opacity-30'}>
                        {active && sort!.dir === -1 ? '↓' : '↑'}
                      </span>
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={rowKey(r)} className="border-t border-border align-top hover:bg-muted/50">
              {columns.map((c) => (
                <td key={c.key} className={`px-3 py-2 ${c.align === 'right' ? 'text-right tabular-nums' : ''} ${c.className ?? ''}`}>
                  {c.cell(r)}
                </td>
              ))}
            </tr>
          ))}
          {!sorted.length && (
            <tr>
              <td colSpan={columns.length} className="px-3 py-8 text-center text-muted-fg">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/** Hàng nút lọc một lựa chọn. */
export function Chips<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([v, text]) => (
        <button key={v} type="button" className="chip" aria-pressed={value === v} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}
