'use client';

export default function LeaveButton() {
  async function leave() {
    await fetch('/api/house', { method: 'DELETE' });
    window.location.reload();
  }
  return <button onClick={leave} className="mt-2 underline">Salir de la casa</button>;
}
