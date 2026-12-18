import type { StockStatus } from '@/lib/types';

const styles: Record<StockStatus, { label: string; className: string }> = {
  have: { label: 'Hay', className: 'bg-white text-black' },
  low: { label: 'Poco', className: 'bg-neutral-200 text-black border-dashed' },
  out: { label: 'No hay', className: 'bg-black text-white' },
};

export default function StatusBadge({ status }: { status: StockStatus }) {
  const { label, className } = styles[status];
  return (
    <span className={`inline-block min-w-20 rounded-full border-2 border-black px-3 py-1 text-center text-sm font-bold ${className}`}>
      {label}
    </span>
  );
}
