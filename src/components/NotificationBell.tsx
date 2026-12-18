'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Note = { id: string; actor: string; action: string; item_name: string; created_at: string; unread: boolean };
type Ctx = { unread: number; open: boolean; toggle: () => void };

const NotificationsContext = createContext<Ctx | null>(null);

// Un solo "cerebro" (consulta cada 10 s y panel) compartido por los botones del menú
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<Note[]>([]);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setUnread(data.unread);
      setItems(data.items);
    } catch {}
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => {
      if (!document.hidden) load();
    }, 10000);
    return () => clearInterval(timer);
  }, [load]);

  async function toggle() {
    if (open) return setOpen(false);
    await load();
    setOpen(true);
    try {
      await fetch('/api/notifications', { method: 'POST' });
      setUnread(0);
    } catch {}
  }

  return (
    <NotificationsContext.Provider value={{ unread, open, toggle }}>
      {children}
      {open && (
        <>
          <button aria-label="Cerrar avisos" onClick={() => setOpen(false)} className="fixed inset-0 z-30 cursor-default" />
          <div className="fixed right-3 top-16 z-40 max-h-[70vh] w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border-2 border-black bg-white p-3 shadow-[4px_4px_0px_0px_#000] md:left-[17rem] md:right-auto md:top-4 md:w-96">
            <h2 className="mb-2 font-bold">Avisos</h2>
            {items.length === 0 && <p className="text-sm text-neutral-600">Sin novedades de los demás.</p>}
            <ul className="divide-y divide-neutral-200">
              {items.map((n) => (
                <li key={n.id} className={`py-2 text-sm ${n.unread ? 'border-l-4 border-black pl-2' : ''}`}>
                  <p>{n.actor} {n.action} <strong>{n.item_name}</strong></p>
                  <time className="text-neutral-600">
                    {new Date(n.created_at).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })}
                  </time>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </NotificationsContext.Provider>
  );
}

// 'icon': botón redondo para la barra del celular. 'row': fila "Avisos" para el menú lateral de PC.
export function BellButton({ variant }: { variant: 'icon' | 'row' }) {
  const ctx = useContext(NotificationsContext);
  if (!ctx) return null;
  const { unread, open, toggle } = ctx;
  const count = unread > 9 ? '9+' : unread;
  const icon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );

  if (variant === 'row') {
    return (
      <button
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-lg border-2 border-black bg-white px-4 py-3 font-bold hover:bg-neutral-200"
      >
        {icon}
        <span>Avisos</span>
        {unread > 0 && (
          <span className="ml-auto flex h-6 min-w-6 items-center justify-center rounded-full bg-black px-1.5 text-xs text-white">{count}</span>
        )}
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      aria-expanded={open}
      aria-label={unread > 0 ? `Avisos, ${unread} nuevos` : 'Avisos'}
      className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-black bg-white"
    >
      {icon}
      {unread > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-xs font-bold text-white">{count}</span>
      )}
    </button>
  );
}
