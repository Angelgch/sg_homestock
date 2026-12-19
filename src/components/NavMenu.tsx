'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { BellButton, NotificationsProvider } from './NotificationBell';

const links = [
  { href: '/', label: 'Inicio', icon: <><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></> },
  { href: '/inventario', label: 'Inventario', icon: <><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" /></> },
  { href: '/compras', label: 'Compras', icon: <><rect width="8" height="4" x="8" y="2" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01" /></> },
  { href: '/mercado', label: 'Mercado', icon: <><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></> },
  { href: '/gastos', label: 'Gastos', icon: <><path d="M3 3v18h18" /><path d="M18 17V9M13 17V5M8 17v-3" /></> },
  { href: '/casa', label: 'Casa', icon: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></> },
];

const isDesktop = () => window.innerWidth >= 768;

type Props = { houseName: string; member: string; children: ReactNode };

export default function NavMenu({ houseName, member, children }: Props) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);

  // En PC arranca abierto (o como lo dejaste); en celular, siempre cerrado
  useEffect(() => {
    try {
      if (isDesktop()) setExpanded(localStorage.getItem('sg-nav') !== '0');
    } catch {}
  }, []);

  function toggle() {
    const next = !expanded;
    setExpanded(next);
    try {
      if (isDesktop()) localStorage.setItem('sg-nav', next ? '1' : '0');
    } catch {}
  }

  return (
    <NotificationsProvider>
      {/* Barra de arriba: menú, logo y avisos */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-3 border-b-2 border-black bg-white px-3">
        <button
          onClick={toggle}
          aria-label={expanded ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={expanded}
          className="flex h-10 w-10 shrink-0 flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-black"
        >
          <span className="h-0.5 w-5 bg-black" />
          <span className="h-0.5 w-5 bg-black" />
          <span className="h-0.5 w-5 bg-black" />
        </button>
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="" width={36} height={36} />
          <span className="text-lg font-black tracking-tight">SG HOMESTOCK</span>
        </Link>
        <div className="ml-auto">
          <BellButton />
        </div>
      </header>

      {/* Celular: al abrir el menú, el resto se ve borroso */}
      {expanded && (
        <button
          aria-label="Cerrar menú"
          onClick={() => setExpanded(false)}
          className="fixed inset-x-0 bottom-0 top-14 z-10 cursor-default bg-white/40 backdrop-blur-md md:hidden"
        />
      )}

      {/* Menú lateral: solo íconos cuando está cerrado, íconos y texto cuando está abierto */}
      <aside
        className={`fixed bottom-0 left-0 top-14 z-20 flex flex-col gap-2 overflow-hidden border-r-2 border-black bg-white p-2 transition-[width] duration-200 ${expanded ? 'w-64' : 'w-16'}`}
      >
        <nav className="flex flex-col gap-2">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                title={l.label}
                aria-label={l.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => !isDesktop() && setExpanded(false)}
                className={`flex h-11 items-center gap-3 overflow-hidden whitespace-nowrap rounded-lg border-2 border-black px-2.5 font-bold ${active ? 'bg-black text-white' : 'bg-white hover:bg-neutral-200'}`}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                  {l.icon}
                </svg>
                {expanded && <span>{l.label}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto overflow-hidden whitespace-nowrap border-t-2 border-black pt-3 text-sm">
          {expanded ? (
            <>
              <p className="font-bold">{houseName}</p>
              <p>{member}</p>
            </>
          ) : (
            <span title={`${houseName}: ${member}`} className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border-2 border-black font-bold">
              {member.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
      </aside>

      <div className={`pl-16 pt-14 transition-[padding] duration-200 ${expanded ? 'md:pl-64' : ''}`}>
        <main className="mx-auto w-full max-w-md px-4 pb-10 pt-6 md:max-w-4xl md:px-8 md:pt-8">{children}</main>
      </div>
    </NotificationsProvider>
  );
}
