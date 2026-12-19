'use client';

import Modal from './Modal';

type Props = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmModal({ open, title, message, confirmLabel = 'Sí', onConfirm, onCancel }: Props) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="mb-4">{message}</p>
      <div className="grid grid-cols-2 gap-3">
        <button onClick={onCancel} className="rounded-lg border-2 border-black py-3 font-bold">No</button>
        <button onClick={onConfirm} className="rounded-lg bg-black py-3 font-bold text-white">{confirmLabel}</button>
      </div>
    </Modal>
  );
}
