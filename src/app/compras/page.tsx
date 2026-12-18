'use client';

import { useState, type FormEvent } from 'react';
import { useStore } from '@/lib/store';

export default function ComprasPage() {
  const { shopping, addToShopping, markBought } = useStore();
  const [name, setName] = useState('');
  const pending = shopping.filter((s) => s.status === 'pending');
  const bought = shopping.filter((s) => s.status === 'bought');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    addToShopping(name);
    setName('');
  }

  return (
    <div className="md:max-w-xl">
      <h1 className="mb-4 text-2xl font-black">Lista de compras</h1>
      <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej. huevos"
          aria-label="Producto"
          className="min-w-0 flex-1 rounded-lg border-2 border-black bg-white p-3"
        />
        <button className="rounded-lg bg-black px-4 font-bold text-white">Agregar</button>
      </form>

      {pending.length === 0 && <p>Nada pendiente. Agrega un producto arriba.</p>}
      <ul className="space-y-3">
        {pending.map((s) => (
          <li key={s.id} className="flex items-center justify-between rounded-xl border-2 border-black bg-white p-4">
            <span className="font-bold">{s.name}</span>
            <button onClick={() => markBought(s)} className="rounded-lg border-2 border-black px-3 py-1 font-medium">
              Comprado
            </button>
          </li>
        ))}
      </ul>

      {bought.length > 0 && (
        <>
          <h2 className="mt-8 mb-2 font-bold">Comprados</h2>
          <ul className="text-neutral-500 line-through">
            {bought.map((s) => <li key={s.id}>{s.name}</li>)}
          </ul>
        </>
      )}
    </div>
  );
}
