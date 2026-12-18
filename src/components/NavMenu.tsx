'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BellButton, NotificationsProvider } from './NotificationBell';

const links = [
  { href: '/', label: 'Inicio' },
  { href: '/inventario', label: 'Inventario' },
  { href: '/compras', label: 'Compras' },
  { href: '/mercado', label: 'Mercado' },
  { href: '/gastos', label: 'Gastos' },
  { href: '/casa', label: 'Casa' },
];

function Brand() {
  return (
    <span className="flex items-center gap-3">
      <Image src="/logo.png" alt="" width={40} height={40} />
      <span className="text-lg font-black tracking-tight">SG HOMESTOCK</span>
    </span>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-2">
      {links.map((l) => {
        const active = pathname === l.href;
        return (
          <Link
            key={l.href}
            href={l.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={`rounded-lg border-2 border-black px-4 py-3 font-bold ${active ? 'bg-black text-white' : 'bg-white hover:bg-neutral-200'}`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Who({ houseName, member }: { houseName: string; member: string }) {
  return (
    <div className="mt-auto border-t-2 border-black pt-4 text-sm">
      <p className="font-bold">{houseName}</p>
      <p>{member}</p>
    </div>
  );
}

export default function NavMenu({ houseName, member }: { houseName: string; member: string }) {
  const [open, setOpen] = useState(false);

  // Con el panel abierto: Escape lo cierra y la página de atrás no se mueve
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <NotificationsProvider>
      {/* PC: menú lateral fijo */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col gap-6 border-r-2 border-black bg-white p-4 md:flex">
        <Link href="/"><Brand /></Link>
        <div className="flex flex-col gap-2">
          <NavLinks />
          <BellButton variant="row" />
        </div>
        <Who houseName={houseName} member={member} />
      </aside>

      {/* Celular: barra de arriba con el logo centrado */}
      <header className="sticky top-0 z-30 border-b-2 border-black bg-white md:hidden">
        <div className="relative flex items-center justify-center px-4 py-3">
          <button
            onClick={() => setOpen(true)}
            aria-label="Abrir menú"
            aria-expanded={open}
            aria-controls="menu-celular"
            className="absolute left-3 flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-black"
          >
            <span className="h-0.5 w-5 bg-black" />
            <span className="h-0.5 w-5 bg-black" />
            <span className="h-0.5 w-5 bg-black" />
          </button>
          <Link href="/"><Brand /></Link>
          <BellButton variant="icon" />
        </div>
      </header>

      {/* Celular: panel lateral con el fondo borroso */}
      <div className={`fixed inset-0 z-40 md:hidden ${open ? '' : 'pointer-events-none'}`} inert={!open}>
        <button
          aria-label="Cerrar menú"
          tabIndex={-1}
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-white/40 backdrop-blur-md transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0'}`}
        />
        <div
          id="menu-celular"
          className={`absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col gap-6 border-r-2 border-black bg-white p-4 transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <div className="flex items-center justify-between">
            <Brand />
            <button
              onClick={() => setOpen(false)}
              aria-label="Cerrar menú"
              className="h-10 w-10 rounded-full border-2 border-black text-xl font-bold leading-none"
            >
              ×
            </button>
          </div>
          <NavLinks onNavigate={() => setOpen(false)} />
          <Who houseName={houseName} member={member} />
        </div>
      </div>
    </NotificationsProvider>
  );
}
