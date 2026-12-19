'use client';

import { useState, type FormEvent } from 'react';
import ConfirmModal from '@/components/ConfirmModal';
import ListSelect from '@/components/ListSelect';
import Modal from '@/components/Modal';
import { useStore } from '@/lib/store';
import type { ShoppingItem } from '@/lib/types';

const money = (n: number) => `S/ ${n.toFixed(2)}`;
const input = 'w-full rounded-lg border-2 border-black bg-white p-3';
const empty = { name: '', price: '', description: '', location: null as string | null, category: null as string | null };

export default function ComprasPage() {
  const { shopping, addToShopping, markBought, isPending } = useStore();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [toBuy, setToBuy] = useState<ShoppingItem | null>(null);

  const pending = shopping.filter((s) => s.status === 'pending');
  const bought = shopping.filter((s) => s.status === 'bought');
  const text = (field: 'name' | 'price' | 'description') => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    const price = form.price.trim() === '' ? null : Number(form.price.replace(',', '.'));
    if (!name) return setError('Escribe el nombre.');
    if (price !== null && !(price >= 0 && price <= 100000)) return setError('Revisa el precio.');
    if (isPending(name)) return setError('Ese producto ya está en la lista.');
    addToShopping({ name, price, description: form.description.trim(), location: form.location, category: form.category });
    setForm(empty);
    setError('');
    setAdding(false);
  }

  return (
    <div className="md:max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-black">Lista de compras</h1>
        <button onClick={() => setAdding(true)} className="rounded-lg bg-black px-4 py-2 font-bold text-white">
          + Agregar
        </button>
      </div>

      {pending.length === 0 && <p>Nada pendiente. Agrega un producto con el botón.</p>}
      <ul className="space-y-3">
        {pending.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl border-2 border-black bg-white p-4">
            <div className="min-w-0">
              <p className="truncate font-bold">{s.name}</p>
              <p className="truncate text-sm capitalize text-neutral-600">
                {[s.description, s.location, s.category].filter(Boolean).join(' · ')}
              </p>
              {s.price !== null && <p className="text-sm font-bold">{money(s.price)}</p>}
            </div>
            <button onClick={() => setToBuy(s)} className="shrink-0 rounded-lg border-2 border-black px-3 py-1 font-medium">
              Comprado
            </button>
          </li>
        ))}
      </ul>

      {bought.length > 0 && (
        <>
          <h2 className="mb-2 mt-8 font-bold">Comprados</h2>
          <ul className="text-neutral-500 line-through">
            {bought.map((s) => <li key={s.id}>{s.name}</li>)}
          </ul>
        </>
      )}

      <Modal open={adding} onClose={() => setAdding(false)} title="Agregar producto">
        <form onSubmit={submit} className="space-y-3">
          <input value={form.name} onChange={text('name')} maxLength={80} placeholder="Nombre (ej. Arroz)" aria-label="Nombre" className={input} />
          <input value={form.price} onChange={text('price')} inputMode="decimal" placeholder="Precio (S/), opcional" aria-label="Precio" className={input} />
          <input value={form.description} onChange={text('description')} maxLength={80} placeholder="Descripción (ej. 1 kg, marca)" aria-label="Descripción" className={input} />
          <ListSelect kind="locations" label="Ubicación" value={form.location} onChange={(v) => setForm((f) => ({ ...f, location: v }))} />
          <ListSelect kind="categories" label="Categoría" value={form.category} onChange={(v) => setForm((f) => ({ ...f, category: v }))} />
          {error && <p role="alert" className="font-bold">{error}</p>}
          <button className="w-full rounded-lg bg-black py-3 font-bold text-white">Agregar a la lista</button>
        </form>
      </Modal>

      <ConfirmModal
        open={toBuy !== null}
        title="Confirmar compra"
        message={`¿Ya compraste ${toBuy?.name ?? ''}${toBuy?.price != null ? ` (${money(toBuy.price)})` : ''}? Se guardará en el inventario con todos sus datos${toBuy?.price != null ? ' y se sumará a tus gastos' : ''}.`}
        confirmLabel="Sí, comprado"
        onConfirm={() => {
          if (toBuy) markBought(toBuy);
          setToBuy(null);
        }}
        onCancel={() => setToBuy(null)}
      />
    </div>
  );
}
