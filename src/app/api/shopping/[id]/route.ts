import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, getHouseId, isId, readBody, text } from '@/lib/api';

type Context = { params: Promise<{ id: string }> };

// Marcar comprado: lista, inventario (con todos sus datos), gasto e historial a la vez
export async function PATCH(req: Request, { params }: Context) {
  const { id } = await params;
  if (!isId(id)) return fail('Id inválido');
  const body = await readBody(req);
  const house = await getHouseId();
  const actor = text(body.actor, 'anónimo');

  const rows = await sql`
    WITH bought AS (
      UPDATE shopping_items
      SET status = 'bought', bought_by = ${actor}::text, bought_at = NOW()
      WHERE id = ${id} AND house_id = ${house} AND status = 'pending'
      RETURNING *
    ), stock AS (
      INSERT INTO inventory_items (house_id, name, status, quantity_text, location, category, updated_by)
      SELECT house_id, name, 'have', quantity_text, location, category, bought_by
      FROM bought WHERE true
      ON CONFLICT (house_id, lower(name)) DO UPDATE
        SET status = 'have',
            quantity_text = COALESCE(EXCLUDED.quantity_text, inventory_items.quantity_text),
            location = COALESCE(EXCLUDED.location, inventory_items.location),
            category = COALESCE(EXCLUDED.category, inventory_items.category),
            updated_by = EXCLUDED.updated_by,
            updated_at = NOW()
    ), purchase AS (
      INSERT INTO purchases (house_id, buyer, total)
      SELECT house_id, bought_by, price FROM bought WHERE price IS NOT NULL
      RETURNING id
    ), saved AS (
      INSERT INTO purchase_items (purchase_id, name, description, quantity, unit_price)
      SELECT purchase.id, bought.name, bought.quantity_text, 1, bought.price FROM purchase, bought
    ), log AS (
      INSERT INTO activity_log (house_id, actor, action, item_name)
      SELECT house_id, bought_by, 'compró', name FROM bought
    )
    SELECT id::text AS id, name, status FROM bought`;
  if (!rows[0]) return fail('No hay un pendiente con ese id', 404);
  return NextResponse.json(rows[0]);
}

export async function DELETE(_req: Request, { params }: Context) {
  const { id } = await params;
  if (!isId(id)) return fail('Id inválido');
  const house = await getHouseId();
  const rows = await sql`
    DELETE FROM shopping_items WHERE id = ${id} AND house_id = ${house} RETURNING id`;
  if (!rows[0]) return fail('No encontrado', 404);
  return new NextResponse(null, { status: 204 });
}
