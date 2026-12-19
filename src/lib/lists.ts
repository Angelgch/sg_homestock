// Solo estos nombres entran en el SQL, nunca texto del usuario
export const KINDS = {
  locations: { table: 'locations', column: 'location' },
  categories: { table: 'categories', column: 'category' },
} as const;

export type Kind = keyof typeof KINDS;
export const isKind = (k: string): k is Kind => k === 'locations' || k === 'categories';
