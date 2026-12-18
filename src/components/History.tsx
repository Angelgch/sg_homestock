'use client';

import { useStore } from '@/lib/store';

export default function History() {
  const { activity } = useStore();

  return (
    <section className="mt-8">
      <h2 className="mb-2 text-lg font-bold">Últimos movimientos</h2>
      {activity.length === 0 && <p>Todavía no hay movimientos.</p>}
      <ul className="divide-y divide-neutral-200">
        {activity.map((a) => (
          <li key={a.id} className="py-2">
            <p>{a.actor} {a.action} <strong>{a.item_name}</strong></p>
            <time className="text-sm text-neutral-600">
              {new Date(a.created_at).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })}
            </time>
          </li>
        ))}
      </ul>
    </section>
  );
}
