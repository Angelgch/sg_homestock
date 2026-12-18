import type { InventoryItem, ShoppingItem } from './types';

export const mockInventory: InventoryItem[] = [
  { id: '1', name: 'Papa', category: 'verduras', location: 'alacena', status: 'have' },
  { id: '2', name: 'Leche', category: 'lácteos', location: 'refri', status: 'low' },
  { id: '3', name: 'Ensalada', category: 'verduras', location: 'refri', status: 'out' },
];

export const mockShopping: ShoppingItem[] = [
  { id: '1', name: 'Leche', status: 'pending' },
  { id: '2', name: 'Ensalada', status: 'pending' },
];
