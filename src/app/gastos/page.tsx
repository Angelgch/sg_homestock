'use client';

import { useEffect, useState } from 'react';

type Month = { month: string; total: number; purchases: number };
type Row = { name: string; spent: number; units?: number };
type Stats = { months: Month[]; products: Row[]; buyers: Row[] };

const money = (n: number) => `S/ ${n.toFixed(2)}`;
const names = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const short = (m: string) => names[Number(m.slice(5, 7)) - 1];
const long = (m: string) => `${short(m)} ${m.slice(0, 4)}`;

function StatCard({ title, value, note }: { title: string; value: string; note?: string }) {
  return (
    <div className="rounded-xl border-2 border-black bg-white p-4">
      <p className="text-sm">{title}</p>
      <p className="text-xl font-black">{value}</p>
      {note && <p className="text-xs text-neutral-600">{note}</p>}
    </div>
  );
}

function HBars({ rows, detail }: { rows: Row[]; detail?: (r: Row) => string }) {
  const max = Math.max(...rows.map((r) => r.spent), 1);
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.name}>
          <div className="mb-1 flex justify-between gap-2 text-sm">
            <span className="truncate font-medium">{r.name}{detail && <span className="font-normal text-neutral-600">{detail(r)}</span>}</span>
            <span className="shrink-0 font-bold">{money(r.spent)}</span>
          </div>
          <div className="h-3 rounded-full border-2 border-black bg-white">
            <div className="h-full rounded-full bg-black" style={{ width: `${(r.spent / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function GastosPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch('/api/stats', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setStats)
      .catch(() => setError(true));
  }, []);

  if (error) return <p>No se pudieron cargar los gastos.</p>;
  if (!stats) return <p>Cargando…</p>;

  const { months, products, buyers } = stats;
  const total12 = months.reduce((s, m) => s + m.total, 0);

  if (total12 === 0) {
    return (
      <>
        <h1 className="mb-4 text-2xl font-black">Gastos</h1>
        <p>Todavía no hay compras. Registra una en Mercado y aquí verás tus gastos.</p>
      </>
    );
  }

  const current = months[months.length - 1];
  const previous = months[months.length - 2];
  const activeMonths = months.filter((m) => m.total > 0).length;
  const max = Math.max(...months.map((m) => m.total), 1);
  const diff = previous.total > 0 ? Math.round(((current.total - previous.total) / previous.total) * 100) : null;

  return (
    <>
      <h1 className="mb-4 text-2xl font-black">Gastos</h1>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          title="Este mes"
          value={money(current.total)}
          note={diff === null ? undefined : `${diff > 0 ? '+' : ''}${diff}% vs mes pasado`}
        />
        <StatCard title="Mes pasado" value={money(previous.total)} />
        <StatCard title="Promedio mensual" value={money(total12 / activeMonths)} note="meses con compras" />
        <StatCard title="Compras" value={String(months.reduce((s, m) => s + m.purchases, 0))} note="últimos 12 meses" />
      </div>

      <section className="mt-8">
        <h2 className="mb-2 text-lg font-bold">Gasto por mes</h2>
        <div className="mt-6 flex h-48 items-end gap-1 border-b-2 border-black">
          {months.map((m, i) => (
            <div key={m.month} className="flex h-full flex-1 flex-col justify-end" title={`${long(m.month)}: ${money(m.total)}`}>
              <span className="mb-1 hidden text-center text-[10px] md:block">{m.total > 0 ? Math.round(m.total) : ''}</span>
              <div
                className={`border-2 border-black ${i === months.length - 1 ? 'bg-black' : 'bg-neutral-300'}`}
                style={{ height: `${Math.max((m.total / max) * 100, 1.5)}%` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1 flex gap-1">
          {months.map((m) => (
            <span key={m.month} className="flex-1 text-center text-[11px]">{short(m.month)}</span>
          ))}
        </div>

        <ul className="mt-4 divide-y divide-neutral-200 text-sm">
          {[...months].reverse().filter((m) => m.total > 0).map((m) => (
            <li key={m.month} className="flex justify-between py-2">
              <span>{long(m.month)}, {m.purchases} {m.purchases === 1 ? 'compra' : 'compras'}</span>
              <span className="font-bold">{money(m.total)}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-8 md:grid md:grid-cols-2 md:gap-8">
        <section className="mb-8 md:mb-0">
          <h2 className="mb-3 text-lg font-bold">Lo que más gastas</h2>
          {products.length === 0 ? <p>Sin datos todavía.</p> : <HBars rows={products} detail={(r) => `, ${r.units} u.`} />}
        </section>
        <section>
          <h2 className="mb-3 text-lg font-bold">Quién compra</h2>
          <HBars rows={buyers} />
        </section>
      </div>
    </>
  );
}
