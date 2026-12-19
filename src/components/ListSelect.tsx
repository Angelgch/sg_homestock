'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import type { ListKind } from '@/lib/types';

type Props = { kind: ListKind; label: string; value: string | null; onChange: (value: string | null) => void };

// Lista desplegable con opción de crear una nueva sin salir del formulario
export default function ListSelect({ kind, label, value, onChange }: Props) {
  const { lists, createListItem } = useStore();
  const items = lists[kind];
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const fallback = items.find((i) => i.is_default)?.name ?? null;

  // Si no eliges nada, queda la fija (alacena u otros)
  useEffect(() => {
    if (value === null && fallback) onChange(fallback);
  }, [value, fallback, onChange]);

  async function create() {
    const created = await createListItem(kind, name);
    if (created) {
      onChange(created);
      setCreating(false);
      setName('');
    }
  }

  return (
    <div>
      <label className="text-sm font-medium">
        {label}
        <select
          value={value ?? ''}
          onChange={(e) => (e.target.value === '__new__' ? setCreating(true) : onChange(e.target.value))}
          className="mt-1 w-full rounded-lg border-2 border-black bg-white p-3 capitalize"
        >
          {items.map((i) => <option key={i.id} value={i.name}>{i.name}</option>)}
          <option value="__new__">+ Crear nueva…</option>
        </select>
      </label>
      {creating && (
        <div className="mt-2 flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                create();
              }
            }}
            maxLength={40}
            placeholder="Nombre"
            aria-label={`Nueva (${label})`}
            className="min-w-0 flex-1 rounded-lg border-2 border-black p-2"
          />
          <button type="button" onClick={create} className="rounded-lg bg-black px-3 font-bold text-white">Crear</button>
          <button type="button" onClick={() => setCreating(false)} className="rounded-lg border-2 border-black px-3">×</button>
        </div>
      )}
    </div>
  );
}
