'use client';

import { useState, type FormEvent } from 'react';
import type { ListItem, ListKind } from '@/lib/types';

type Props = { kind: ListKind; title: string; items: ListItem[]; onChanged: () => void | Promise<void> };

const btn = 'rounded-lg border-2 border-black px-2 py-0.5 text-sm font-medium';

export default function ListManager({ kind, title, items, onChanged }: Props) {
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function call(url: string, method: string, body?: object) {
    setError('');
    const res = await fetch(url, { method, body: body && JSON.stringify(body) });
    if (!res.ok) {
      setError((await res.json().catch(() => ({}))).error ?? 'No se pudo.');
      return false;
    }
    await onChanged();
    return true;
  }

  async function add(e: FormEvent) {
    e.preventDefault();
    if (await call(`/api/lists/${kind}`, 'POST', { name })) setName('');
  }

  return (
    <section className="mb-6">
      <h3 className="mb-2 font-bold">{title}</h3>
      <ul className="mb-3 space-y-2">
        {items.map((it) => (
          <li key={it.id} className="rounded-lg border-2 border-black p-2">
            {editing === it.id ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await call(`/api/lists/${kind}/${it.id}`, 'PATCH', { name: draft })) setEditing(null);
                }}
                className="flex gap-2"
              >
                <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={40} aria-label="Nuevo nombre" className="min-w-0 flex-1 rounded border-2 border-black p-1" />
                <button className={btn}>Guardar</button>
                <button type="button" onClick={() => setEditing(null)} className={btn}>Cancelar</button>
              </form>
            ) : deleting === it.id ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>¿Eliminar “{it.name}”? Los productos quedarán sin {kind === 'locations' ? 'ubicación' : 'categoría'}.</span>
                <span className="flex gap-2">
                  <button onClick={async () => { await call(`/api/lists/${kind}/${it.id}`, 'DELETE'); setDeleting(null); }} className={`${btn} bg-black text-white`}>Sí</button>
                  <button onClick={() => setDeleting(null)} className={btn}>No</button>
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span className="truncate capitalize">{it.name}</span>
                {it.is_default ? (
                  <span className="text-xs text-neutral-600">fija</span>
                ) : (
                  <span className="flex gap-2">
                    <button onClick={() => { setEditing(it.id); setDraft(it.name); setError(''); }} className={btn}>Editar</button>
                    <button onClick={() => { setDeleting(it.id); setError(''); }} className={btn}>Eliminar</button>
                  </span>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Nueva…" aria-label={`Nueva (${title})`} className="min-w-0 flex-1 rounded-lg border-2 border-black p-2" />
        <button className="rounded-lg bg-black px-3 font-bold text-white">Crear</button>
      </form>
      {error && <p role="alert" className="mt-2 text-sm font-bold">{error}</p>}
    </section>
  );
}
