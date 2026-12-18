'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { mockInventory, mockShopping } from './mock-data';
import type { InventoryItem, ShoppingItem, StockStatus } from './types';

const nextStatus: Record<StockStatus, StockStatus> = { have: 'low', low: 'out', out: 'have' };
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const newId = () => `${Date.now()}-${Math.random()}`;

function useStoreValue() {
  const [inventory, setInventory] = useState<InventoryItem[]>(mockInventory);
  const [shopping, setShopping] = useState<ShoppingItem[]>(mockShopping);

  const isPending = (name: string) =>
    shopping.some((s) => s.status === 'pending' && same(s.name, name));

  function cycleStatus(id: string) {
    setInventory((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: nextStatus[i.status] } : i)),
    );
  }

  function addToShopping(name: string) {
    const clean = name.trim();
    if (!clean || isPending(clean)) return;
    setShopping((prev) => [...prev, { id: newId(), name: clean, status: 'pending' }]);
  }

  function markBought(item: ShoppingItem) {
    setShopping((prev) =>
      prev.map((s) => (s.id === item.id ? { ...s, status: 'bought' } : s)),
    );
    setInventory((prev) =>
      prev.some((i) => same(i.name, item.name))
        ? prev.map((i) => (same(i.name, item.name) ? { ...i, status: 'have' } : i))
        : [...prev, { id: newId(), name: item.name, category: 'otros', location: 'alacena', status: 'have' }],
    );
  }

  return { inventory, shopping, isPending, cycleStatus, addToShopping, markBought };
}

const StoreContext = createContext<ReturnType<typeof useStoreValue> | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <StoreContext.Provider value={useStoreValue()}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore debe usarse dentro de StoreProvider');
  return store;
}
