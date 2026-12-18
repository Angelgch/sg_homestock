'use client';

import type { ReactNode } from 'react';
import { useStore } from '@/lib/store';

export default function Sync({ children }: { children: ReactNode }) {
  const { loading, error, refresh } = useStore();
  if (loading) return <p>Cargando…</p>;

  return (
    <>
      {error && <p role="alert" className="mb-4 rounded-lg bg-black p-3 text-white">{error}</p>}
      <div className="mb-2 text-right">
        <button onClick={refresh} className="text-sm underline">Actualizar</button>
      </div>
      {children}
    </>
  );
}
