'use client';

import { useCallback, useEffect, useState } from 'react';
import Modal from '@/components/Modal';

type Member = { id: string; name: string; role: 'admin' | 'member' };
type Info = { me: { id: string; role: string }; houseName: string; code: string; members: Member[] };

const btn = 'rounded-lg border-2 border-black px-3 py-1 text-sm font-medium';

export default function CasaPage() {
  const [info, setInfo] = useState<Info | null>(null);
  const [message, setMessage] = useState('');
  const [cleaning, setCleaning] = useState(false);
  const [word, setWord] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/members', { cache: 'no-store' });
      if (res.ok) setInfo(await res.json());
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  async function call(url: string, method: string, body?: object, after: () => void = load) {
    setMessage('');
    const res = await fetch(url, { method, body: body && JSON.stringify(body) });
    if (!res.ok) {
      setMessage((await res.json().catch(() => ({}))).error ?? 'No se pudo hacer.');
      return;
    }
    after();
  }

  if (!info) return <p>Cargando…</p>;
  const isAdmin = info.me.role === 'admin';

  return (
    <div className="md:max-w-xl">
      <h1 className="mb-1 text-2xl font-black">{info.houseName}</h1>
      <p className="mb-4 text-sm">
        Código de invitación: <span className="font-mono font-bold">{info.code}</span>
      </p>
      {message && <p role="alert" className="mb-4 rounded-lg bg-black p-3 text-white">{message}</p>}

      <h2 className="mb-2 font-bold">Miembros</h2>
      <ul className="space-y-3">
        {info.members.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-black bg-white p-3">
            <span className="font-bold">
              {m.name}
              {m.id === info.me.id && ' (tú)'}
              <span className="ml-2 rounded-full border border-black px-2 text-xs font-normal">
                {m.role === 'admin' ? 'Admin' : 'Miembro'}
              </span>
            </span>
            {isAdmin && m.id !== info.me.id && (
              <span className="flex gap-2">
                <button
                  className={btn}
                  onClick={() => call(`/api/members/${m.id}`, 'PATCH', { role: m.role === 'admin' ? 'member' : 'admin' })}
                >
                  {m.role === 'admin' ? 'Quitar admin' : 'Hacer admin'}
                </button>
                <button
                  className={btn}
                  onClick={() => window.confirm(`¿Quitar a ${m.name} de la casa?`) && call(`/api/members/${m.id}`, 'DELETE')}
                >
                  Quitar
                </button>
              </span>
            )}
          </li>
        ))}
      </ul>

      <p className="mt-4 text-sm text-neutral-600">
        Los miembros usan inventario, compras y mercado. El admin además administra miembros, el código y la casa.
      </p>

      {isAdmin && (
        <section className="mt-8 rounded-xl border-2 border-dashed border-black p-4">
          <h2 className="mb-3 font-bold">Zona de admin</h2>
          <div className="flex flex-wrap gap-2">
            <a href="/api/export" download className={btn}>Exportar a Excel</a>
            <button className={btn} onClick={() => setCleaning(true)}>Limpiar datos</button>
            <button
              className={btn}
              onClick={() => window.confirm('El código anterior dejará de servir para unirse. ¿Cambiarlo?') && call('/api/house/manage', 'POST')}
            >
              Cambiar código de invitación
            </button>
            <button
              className="rounded-lg bg-black px-3 py-1 text-sm font-medium text-white"
              onClick={() => {
                const confirm = window.prompt(`Esto borra la casa y TODOS sus datos. Escribe "${info.houseName}" para confirmar:`);
                if (confirm) call('/api/house/manage', 'DELETE', { confirm }, () => window.location.reload());
              }}
            >
              Eliminar casa
            </button>
          </div>
        </section>
      )}
      <Modal open={cleaning} onClose={() => setCleaning(false)} title="Limpiar datos">
        <p className="mb-2">
          Esto borra el inventario, la lista de compras, las compras, los gastos y los movimientos.
          Se mantienen los miembros, las ubicaciones y las categorías.
        </p>
        <p className="mb-3 text-sm">
          Antes tienes que descargar el Excel con <strong>Exportar a Excel</strong> (vale por 30 minutos). No se puede deshacer.
        </p>
        <input
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder="Escribe LIMPIAR"
          aria-label="Escribe LIMPIAR para confirmar"
          className="mb-3 w-full rounded-lg border-2 border-black p-3"
        />
        <button
          disabled={word !== 'LIMPIAR'}
          onClick={() => {
            setCleaning(false);
            call('/api/house/clean', 'POST', { confirm: word }, () => {
              setWord('');
              setMessage('Listo: la casa quedó en cero.');
            });
          }}
          className="w-full rounded-lg bg-black py-3 font-bold text-white disabled:bg-neutral-400"
        >
          Limpiar todo
        </button>
      </Modal>
    </div>
  );
}
