'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Activity, InventoryItem, ListItem, ListKind, Lists, NewShopping, ShoppingItem, StockStatus } from './types';

const nextStatus: Record<StockStatus, StockStatus> = { have: 'low', low: 'out', out: 'have' };
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

async function api<T>(url: string, method = 'GET', body?: object): Promise<T> {
  const res = await fetch(url, { method, body: body && JSON.stringify(body), cache: 'no-store' });
  if (!res.ok) throw new Error(`Error ${res.status}`);
  return res.json();
}

function useStoreValue() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [shopping, setShopping] = useState<ShoppingItem[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [lists, setLists] = useState<Lists>({ locations: [], categories: [] });
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState('');
  const [actionError, setActionError] = useState('');
  const version = useRef(0); // cuántos cambios locales van
  const saving = useRef(0); // cambios que aún se están guardando

  const refresh = useCallback(async () => {
    const started = version.current;
    try {
      const [inv, shop, act, ls] = await Promise.all([
        api<InventoryItem[]>('/api/inventory'),
        api<ShoppingItem[]>('/api/shopping'),
        api<Activity[]>('/api/activity'),
        api<Lists>('/api/lists'),
      ]);
      // Si hubo cambios mientras cargaba, esta respuesta ya es vieja
      if (started !== version.current || saving.current > 0) return;
      setInventory(inv);
      setShopping(shop);
      setActivity(act);
      setLists(ls);
      setSyncError('');
      setLoading(false);
    } catch {
      setSyncError('No se pudo conectar con el servidor.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, 10000);
    return () => clearInterval(timer);
  }, [refresh]);

  // Guarda en el servidor; si falla, deshace el cambio en pantalla
  async function save(request: () => Promise<unknown>, revert: () => void) {
    version.current++;
    saving.current++;
    setActionError('');
    try {
      await request();
    } catch {
      revert();
      setActionError('No se guardó el cambio. Inténtalo otra vez.');
    } finally {
      saving.current--;
      refresh();
    }
  }

  const isPending = (name: string) =>
    shopping.some((s) => s.status === 'pending' && same(s.name, name));

  function cycleStatus(id: string) {
    const item = inventory.find((i) => i.id === id);
    if (!item || id.startsWith('tmp')) return;
    const status = nextStatus[item.status];
    const set = (value: StockStatus) =>
      setInventory((prev) => prev.map((i) => (i.id === id ? { ...i, status: value } : i)));
    set(status);
    save(() => api(`/api/inventory/${id}`, 'PATCH', { status }), () => set(item.status));
  }

  function addToShopping(input: NewShopping) {
    const name = input.name.trim();
    if (!name || isPending(name)) return;
    const id = `tmp-${Date.now()}`;
    setShopping((prev) => [
      ...prev,
      {
        id, name, status: 'pending',
        price: input.price ?? null,
        description: input.description || null,
        location: input.location ?? null,
        category: input.category ?? null,
      },
    ]);
    save(
      () => api('/api/shopping', 'POST', { ...input, name }),
      () => setShopping((prev) => prev.filter((s) => s.id !== id)),
    );
  }

  // Devuelve el nombre de la ubicación/categoría (la crea si no existe)
  async function createListItem(kind: ListKind, name: string): Promise<string | null> {
    const clean = name.trim();
    if (!clean) return null;
    const existing = lists[kind].find((l) => same(l.name, clean));
    if (existing) return existing.name;
    try {
      const created = await api<ListItem>(`/api/lists/${kind}`, 'POST', { name: clean });
      await refresh();
      return created.name;
    } catch {
      setActionError('No se pudo crear.');
      return null;
    }
  }

  function markBought(item: ShoppingItem) {
    if (item.id.startsWith('tmp')) return;
    const before = inventory.find((i) => same(i.name, item.name));
    const setBought = (status: ShoppingItem['status']) =>
      setShopping((prev) => prev.map((s) => (s.id === item.id ? { ...s, status } : s)));
    const setStock = (status: StockStatus) =>
      setInventory((prev) => prev.map((i) => (i.id === before?.id ? { ...i, status } : i)));
    setBought('bought');
    setStock('have');
    save(
      () => api(`/api/shopping/${item.id}`, 'PATCH', {}),
      () => {
        setBought('pending');
        if (before) setStock(before.status);
      },
    );
  }

  return {
    inventory, shopping, activity, lists, loading,
    error: actionError || syncError,
    refresh, isPending, cycleStatus, addToShopping, markBought, createListItem,
  };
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
