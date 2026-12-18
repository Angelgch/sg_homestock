'use client';

import { useState, type FormEvent } from 'react';

export default function Onboarding() {
  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [member, setMember] = useState('');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/house', {
        method: 'POST',
        body: JSON.stringify({ mode, member, houseName: value, code: value }),
      });
      if (res.ok) return window.location.reload();
      setError((await res.json()).error);
    } catch {
      setError('No se pudo conectar.');
    }
    setBusy(false);
  }

  const input = 'w-full rounded-lg border-2 border-black bg-white p-3';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {(['create', 'join'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setValue(''); setError(''); }}
            className={`rounded-lg border-2 border-black py-2 font-bold ${mode === m ? 'bg-black text-white' : ''}`}
          >
            {m === 'create' ? 'Crear casa' : 'Unirme'}
          </button>
        ))}
      </div>
      <input required maxLength={40} value={member} onChange={(e) => setMember(e.target.value)} placeholder="Tu nombre" aria-label="Tu nombre" className={input} />
      <input
        required={mode === 'join'}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={mode === 'create' ? 'Nombre de la casa (opcional)' : 'Código de invitación'}
        aria-label={mode === 'create' ? 'Nombre de la casa' : 'Código de invitación'}
        className={input}
      />
      {error && <p role="alert" className="font-bold">{error}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-black py-3 font-bold text-white">
        {busy ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
