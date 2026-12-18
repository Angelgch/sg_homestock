'use client';

import Link from 'next/link';
import History from '@/components/History';
import { useStore } from '@/lib/store';
import { FEATURES } from '@/lib/features';

export default function Home() {
  const { inventory, shopping } = useStore();
  const summary = [
    { label: 'Hay', value: inventory.filter((i) => i.status === 'have').length, href: '/inventario' },
    { label: 'Poco', value: inventory.filter((i) => i.status === 'low').length, href: '/inventario' },
    { label: 'No hay', value: inventory.filter((i) => i.status === 'out').length, href: '/inventario' },
    { label: 'Por comprar', value: shopping.filter((s) => s.status === 'pending').length, href: '/compras' },
  ];

  return (
    <>
      <h1 className="mb-4 text-2xl font-black">Tu casa hoy</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {summary.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-xl border-2 border-black bg-white p-4">
            <p className="text-4xl font-black">{s.value}</p>
            <p className="font-medium">{s.label}</p>
          </Link>
        ))}
      </div>
      {!FEATURES.AI_ASSISTANT && (
        <p className="mt-6 rounded-xl border-2 border-dashed border-neutral-400 p-4 text-neutral-600">
          Cocina (próximamente)
        </p>
      )}
      <History />
    </>
  );
}
