'use client';

import { useEffect, type ReactNode } from 'react';

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode };

export default function Modal({ open, onClose, title, children }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button aria-label="Cerrar" onClick={onClose} className="absolute inset-0 cursor-default bg-white/40 backdrop-blur-md" />
      <div role="dialog" aria-modal="true" aria-label={title} className="relative max-h-[85vh] w-full max-w-md overflow-y-auto rounded-xl border-2 border-black bg-white p-4 shadow-[4px_4px_0px_0px_#000]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Cerrar" className="h-9 w-9 rounded-full border-2 border-black text-xl leading-none">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
