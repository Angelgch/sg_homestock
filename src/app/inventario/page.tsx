'use client';

import { useState } from 'react';
import ItemCard from '@/components/ItemCard';
import { useStore } from '@/lib/store';

export default function InventarioPage() {
  const { inventory } = useStore();
  const [location, setLocation] = useState('todas');
  const [category, setCategory] = useState('todas');

  const categories = [...new Set(inventory.map((i) => i.category))];
  const visible = inventory.filter(
    (i) =>
      (location === 'todas' || i.location === location) &&
      (category === 'todas' || i.category === category),
  );
  const select = 'mt-1 w-full rounded-lg border-2 border-black bg-white p-2';

  return (
    <>
      <h1 className="mb-4 text-2xl font-black">Inventario</h1>
      <div className="mb-4 grid grid-cols-2 gap-3 md:max-w-md">
        <label className="text-sm font-medium">
          Ubicación
          <select value={location} onChange={(e) => setLocation(e.target.value)} className={select}>
            {['todas', 'refri', 'alacena', 'congelador'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">
          Categoría
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={select}>
            {['todas', ...categories].map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
      </div>
      <p className="mb-3 text-sm text-neutral-600">Toca el estado para cambiarlo.</p>
      {visible.length === 0 && <p>No hay productos con estos filtros.</p>}
      <ul className="grid gap-4 md:grid-cols-2">
        {visible.map((item) => <ItemCard key={item.id} item={item} />)}
      </ul>
    </>
  );
}
