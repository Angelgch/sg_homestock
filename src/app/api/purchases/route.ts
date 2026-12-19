import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, getHouseId, readBody, text } from '@/lib/api';

export async function GET() {
  const house = await getHouseId();
  const rows = await sql`
    SELECT p.id::text AS id, p.buyer, p.total::float8 AS total, p.created_at,
           (SELECT COUNT(*)::int FROM purchase_items i WHERE i.purchase_id = p.id) AS items
    FROM purchases p WHERE p.house_id = ${house}
    ORDER BY p.created_at DESC LIMIT 10`;
  return NextResponse.json(rows);
}

// Guarda la compra completa: historial + stock + lista de compras + movimientos, todo junto
export async function POST(req: Request) {
  const body = await readBody(req);
  const raw: unknown[] = Array.isArray(body.items) ? body.items.slice(0, 100) : [];

  const items = raw.flatMap((r) => {
    const o = (r ?? {}) as Record<string, unknown>;
    const name = text(o.name).slice(0, 80);
    const quantity = Math.floor(Number(o.quantity));
    const price = Math.round(Number(o.price) * 100) / 100;
    if (!name || !(quantity >= 1 && quantity <= 999) || !(price >= 0 && price <= 100000)) return [];
    return [{
      name, description: text(o.description).slice(0, 80), quantity, price,
      location: text(o.location).slice(0, 40) || null,
      category: text(o.category).slice(0, 40) || null,
    }];
  });
  if (items.length === 0 || items.length !== raw.length) return fail('Hay productos con datos inválidos');

  const house = await getHouseId();
  const actor = text(body.actor, 'anónimo');
  const json = JSON.stringify(items);

  const rows = await sql`
    WITH lines AS (
      SELECT * FROM jsonb_to_recordset(${json}::jsonb)
        AS x(name text, description text, quantity int, price numeric, location text, category text)
    ), purchase AS (
      INSERT INTO purchases (house_id, buyer, total)
      SELECT ${house}::int, ${actor}::text, COALESCE(SUM(quantity * price), 0) FROM lines
      RETURNING id, total
    ), saved AS (
      INSERT INTO purchase_items (purchase_id, name, description, quantity, unit_price)
      SELECT purchase.id, lines.name, lines.description, lines.quantity, lines.price
      FROM purchase, lines
    ), stock AS (
      INSERT INTO inventory_items (house_id, name, status, quantity_text, location, category, updated_by)
      SELECT DISTINCT ON (lower(name)) ${house}::int, name, 'have',
             NULLIF(concat_ws(' · ', NULLIF(description, ''), CASE WHEN quantity > 1 THEN '×' || quantity END), ''),
             (SELECT l.name FROM locations l WHERE l.house_id = ${house}::int AND lower(l.name) = lower(lines.location)),
             (SELECT c.name FROM categories c WHERE c.house_id = ${house}::int AND lower(c.name) = lower(lines.category)),
             ${actor}::text
      FROM lines ORDER BY lower(name)
      ON CONFLICT (house_id, lower(name)) DO UPDATE
        SET status = 'have',
            quantity_text = COALESCE(EXCLUDED.quantity_text, inventory_items.quantity_text),
            location = COALESCE(EXCLUDED.location, inventory_items.location),
            category = COALESCE(EXCLUDED.category, inventory_items.category),
            updated_by = EXCLUDED.updated_by,
            updated_at = NOW()
    ), done AS (
      UPDATE shopping_items
      SET status = 'bought', bought_by = ${actor}::text, bought_at = NOW()
      WHERE house_id = ${house}::int AND status = 'pending'
        AND lower(name) IN (SELECT lower(name) FROM lines)
    ), log AS (
      INSERT INTO activity_log (house_id, actor, action, item_name)
      SELECT ${house}::int, ${actor}::text, 'compró en el mercado', name FROM lines
    )
    SELECT id::text AS id, total::float8 AS total FROM purchase`;
  return NextResponse.json(rows[0], { status: 201 });
}
