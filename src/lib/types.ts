export type StockStatus = 'have' | 'low' | 'out';
export type ShoppingStatus = 'pending' | 'bought';
export type Location = 'refri' | 'alacena' | 'congelador';

export type InventoryItem = {
  id: string;
  name: string;
  category: string;
  location: Location;
  status: StockStatus;
  quantity_text?: string | null;
};

export type ShoppingItem = {
  id: string;
  name: string;
  status: ShoppingStatus;
};

export type Activity = {
  id: string;
  actor: string;
  action: string;
  item_name: string;
  created_at: string;
};
