'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Inicio' },
  { href: '/inventario', label: 'Inventario' },
  { href: '/compras', label: 'Compras' },
  { href: '/mercado', label: 'Mercado' },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 border-t-2 border-black bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-md grid-cols-4">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`py-4 text-center text-sm font-bold ${pathname === l.href ? 'bg-black text-white' : 'text-black'}`}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
