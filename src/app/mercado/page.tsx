'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import ListSelect from '@/components/ListSelect';
import { useStore } from '@/lib/store';

type Line = {
  id: string; name: string; description: string; quantity: number; price: number;
  location?: string | null; category?: string | null;
};
type Purchase = { id: string; buyer: string; total: number; items: number; created_at: string };

const KEY = 'sg-mercado-borrador';
const money = (n: number) => `S/ ${n.toFixed(2)}`;
const input = 'w-full rounded-lg border-2 border-black bg-white p-3';

export default function MercadoPage() {
  const { refresh } = useStore();
  const [lines, setLines] = useState<Line[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [history, setHistory] = useState<Purchase[]>([]);
  const [form, setForm] = useState({ name: '', description: '', quantity: '1', price: '' });
  const [place, setPlace] = useState<{ location: string | null; category: string | null }>({ location: null, category: null });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  // El borrador se guarda en este celular: si recargas en el mercado, no pierdes la lista
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      if (Array.isArray(saved)) setLines(saved);
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  }, [lines, loaded]);

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/purchases', { cache: 'no-store' });
      if (res.ok) setHistory(await res.json());
    } catch {}
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  const total = lines.reduce((sum, l) => sum + l.quantity * l.price, 0);
  const set = (field: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  function addLine(e: FormEvent) {
    e.preventDefault();
    const quantity = Math.floor(Number(form.quantity));
    const price = Number(form.price.replace(',', '.'));
    if (!form.name.trim() || form.price.trim() === '' || !(quantity >= 1 && quantity <= 999) || !(price >= 0 && price <= 100000)) {
      setMessage('Revisa el nombre, la cantidad y el precio.');
      return;
    }
    setLines((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, name: form.name.trim(), description: form.description.trim(), quantity, price, location: place.location, category: place.category },
    ]);
    setForm({ name: '', description: '', quantity: '1', price: '' });
    setMessage('');
  }

  async function saveAll() {
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/purchases', { method: 'POST', body: JSON.stringify({ items: lines }) });
      if (!res.ok) throw new Error();
      setLines([]);
      setMessage('Listo: todo se añadió al stock.');
      refresh();
      loadHistory();
    } catch {
      setMessage('No se pudo guardar. Tu lista sigue aquí, inténtalo otra vez.');
    }
    setSaving(false);
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-black">Mercado</h1>

      <div className="md:grid md:grid-cols-2 md:items-start md:gap-8">
      <form onSubmit={addLine} className="mb-6 space-y-3">
        <input value={form.name} onChange={set('name')} maxLength={80} placeholder="Producto (ej. Arroz)" aria-label="Producto" className={input} />
        <input value={form.description} onChange={set('description')} maxLength={80} placeholder="Descripción (ej. 1 kg, marca)" aria-label="Descripción" className={input} />
        <div className="grid grid-cols-2 gap-3">
          <input value={form.quantity} onChange={set('quantity')} inputMode="numeric" placeholder="Cantidad" aria-label="Cantidad" className={input} />
          <input value={form.price} onChange={set('price')} inputMode="decimal" placeholder="Precio c/u (S/)" aria-label="Precio por unidad" className={input} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <ListSelect kind="locations" label="Ubicación" value={place.location} onChange={(v) => setPlace((p) => ({ ...p, location: v }))} />
          <ListSelect kind="categories" label="Categoría" value={place.category} onChange={(v) => setPlace((p) => ({ ...p, category: v }))} />
        </div>
        <button className="w-full rounded-lg border-2 border-black py-3 font-bold">Agregar a la suma</button>
      </form>

      <div>

      {lines.length === 0 && <p className="text-neutral-600">Agrega lo que vas poniendo en el carrito.</p>}
      <ul className="space-y-3">
        {lines.map((l) => (
          <li key={l.id} className="flex items-center justify-between gap-3 rounded-xl border-2 border-black bg-white p-3">
            <div className="min-w-0">
              <p className="truncate font-bold">{l.name}</p>
              <p className="truncate text-sm text-neutral-600">
                {l.description && `${l.description}, `}{l.quantity} × {money(l.price)}
              </p>
              {(l.location || l.category) && (
                <p className="truncate text-xs capitalize text-neutral-600">{[l.location, l.category].filter(Boolean).join(' · ')}</p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className="font-bold">{money(l.quantity * l.price)}</span>
              <button
                onClick={() => setLines((prev) => prev.filter((x) => x.id !== l.id))}
                aria-label={`Quitar ${l.name}`}
                className="h-9 w-9 rounded-full border-2 border-black text-xl font-bold leading-none"
              >
                −
              </button>
            </div>
          </li>
        ))}
      </ul>

      {message && <p role="status" className="mt-4 font-bold">{message}</p>}

      {lines.length > 0 && (
        <div className="sticky bottom-4 mt-6 rounded-xl border-2 border-black bg-white p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="mb-3 flex items-baseline justify-between">
            <span className="font-medium">Total ({lines.length} productos)</span>
            <span className="text-2xl font-black">{money(total)}</span>
          </div>
          <button onClick={saveAll} disabled={saving} className="w-full rounded-lg bg-black py-3 font-bold text-white disabled:bg-neutral-500">
            {saving ? 'Guardando…' : 'Añadir todo al stock'}
          </button>
          <button
            onClick={() => window.confirm('¿Vaciar la lista?') && setLines([])}
            className="mt-2 w-full text-sm underline"
          >
            Vaciar lista
          </button>
        </div>
      )}
      </div>
      </div>

      <section className="mt-8">
        <h2 className="mb-2 text-lg font-bold">Últimas compras</h2>
        {history.length === 0 && <p>Todavía no hay compras guardadas.</p>}
        <ul className="divide-y divide-neutral-200">
          {history.map((p) => (
            <li key={p.id} className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium">{p.buyer}, {p.items} productos</p>
                <time className="text-sm text-neutral-600">
                  {new Date(p.created_at).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })}
                </time>
              </div>
              <span className="font-bold">{money(p.total)}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
