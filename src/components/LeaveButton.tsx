'use client';

export default function LeaveButton() {
  async function leave() {
    if (!window.confirm('¿Salir de la casa?')) return;
    const res = await fetch('/api/house', { method: 'DELETE' });
    if (!res.ok) {
      window.alert((await res.json().catch(() => ({}))).error ?? 'No se pudo salir.');
      return;
    }
    window.location.reload();
  }
  return <button onClick={leave} className="mt-2 underline">Salir de la casa</button>;
}
