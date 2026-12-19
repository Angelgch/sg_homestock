'use client';

import { useState } from 'react';
import ItemCard from '@/components/ItemCard';
import ListManager from '@/components/ListManager';
import Modal from '@/components/Modal';
import { useStore } from '@/lib/store';
import type { ListItem } from '@/lib/types';

const NONE = '__none__';
const select = 'mt-1 w-full rounded-lg border-2 border-black bg-white p-2 capitalize';

function Filter({ label, none, value, onChange, items }: {
  label: string; none: string; value: string; onChange: (v: string) => void; items: ListItem[];
}) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className={select}>
        <option value="todas">Todas</option>
        {items.map((i) => <option key={i.id} value={i.name}>{i.name}</option>)}
        <option value={NONE}>{none}</option>
      </select>
    </label>
  );
}

export default function InventarioPage() {
  const { inventory, lists, refresh } = useStore();
  const [location, setLocation] = useState('todas');
  const [category, setCategory] = useState('todas');
  const [managing, setManaging] = useState(false);

  // Si la elegida se eliminó o renombró, vuelve a "Todas"
  const valid = (v: string, items: ListItem[]) =>
    v === 'todas' || v === NONE || items.some((i) => i.name === v) ? v : 'todas';
  const loc = valid(location, lists.locations);
  const cat = valid(category, lists.categories);
  const match = (value: string | null, f: string) =>
    f === 'todas' || (f === NONE ? value === null : value?.toLowerCase() === f.toLowerCase());

  const visible = inventory.filter((i) => match(i.location, loc) && match(i.category, cat));

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-black">Inventario</h1>
        <button onClick={() => setManaging(true)} className="rounded-lg border-2 border-black px-3 py-1 text-sm font-bold">
          Gestionar
        </button>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 md:max-w-md">
        <Filter label="Ubicación" none="Sin ubicación" value={loc} onChange={setLocation} items={lists.locations} />
        <Filter label="Categoría" none="Sin categoría" value={cat} onChange={setCategory} items={lists.categories} />
      </div>

      {inventory.length === 0 && <p>Aún no hay productos. Se agregan al comprar en Compras o Mercado.</p>}
      {visible.length > 0 && (
        <>
          <p className="mb-3 text-sm text-neutral-600">Toca el estado para cambiarlo.</p>
          <ul className="divide-y-2 divide-black overflow-hidden rounded-xl border-2 border-black bg-white md:max-w-2xl">
            {visible.map((item) => <ItemCard key={item.id} item={item} />)}
          </ul>
        </>
      )}

      <Modal open={managing} onClose={() => setManaging(false)} title="Ubicaciones y categorías">
        <ListManager kind="locations" title="Ubicaciones" items={lists.locations} onChanged={refresh} />
        <ListManager kind="categories" title="Categorías" items={lists.categories} onChanged={refresh} />
      </Modal>
    </>
  );
}
