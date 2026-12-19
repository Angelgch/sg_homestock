export type StockStatus = 'have' | 'low' | 'out';
export type ShoppingStatus = 'pending' | 'bought';
export type Location = 'refri' | 'alacena' | 'congelador';

export type InventoryItem = {
  id: string;
  name: string;
  category: string | null;
  location: string | null;
  status: StockStatus;
  quantity_text?: string | null;
};

export type ShoppingItem = {
  id: string;
  name: string;
  status: ShoppingStatus;
  price: number | null;
  description: string | null;
  location: string | null;
  category: string | null;
};

export type NewShopping = {
  name: string;
  price?: number | null;
  description?: string | null;
  location?: string | null;
  category?: string | null;
};

export type Activity = {
  id: string;
  actor: string;
  action: string;
  item_name: string;
  created_at: string;
};

export type ListKind = 'locations' | 'categories';
export type ListItem = { id: string; name: string; is_default: boolean };
export type Lists = { locations: ListItem[]; categories: ListItem[] };
