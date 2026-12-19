'use client';

import StatusBadge from './StatusBadge';
import { useStore } from '@/lib/store';
import type { InventoryItem } from '@/lib/types';

export default function ItemCard({ item }: { item: InventoryItem }) {
  const { cycleStatus, addToShopping, isPending } = useStore();
  const pending = isPending(item.name);

  return (
    <li className="p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold">{item.name}</h2>
          <p className="text-sm capitalize text-neutral-600">
            {item.location ?? 'sin ubicación'} · {item.category ?? 'sin categoría'}
          </p>
          {item.quantity_text && <p className="text-sm font-medium">{item.quantity_text}</p>}
        </div>
        <button onClick={() => cycleStatus(item.id)} aria-label={`Cambiar estado de ${item.name}`}>
          <StatusBadge status={item.status} />
        </button>
      </div>
      {item.status !== 'have' && (
        <button
          onClick={() => addToShopping({ name: item.name, description: item.quantity_text, location: item.location, category: item.category })}
          disabled={pending}
          className="mt-3 w-full rounded-lg border border-black py-2 font-medium disabled:border-neutral-300 disabled:text-neutral-500"
        >
          {pending ? 'Ya está en la lista' : 'Agregar a la lista'}
        </button>
      )}
    </li>
  );
}
