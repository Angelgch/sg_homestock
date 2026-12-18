import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, getHouseId, isId, readBody, text } from '@/lib/api';

type Context = { params: Promise<{ id: string }> };

// Marcar comprado: actualiza la lista, el inventario y el historial a la vez
export async function PATCH(req: Request, { params }: Context) {
  const { id } = await params;
  if (!isId(id)) return fail('Id inválido');
  const body = await readBody(req);
  const house = await getHouseId();

  const rows = await sql`
    WITH bought AS (
      UPDATE shopping_items
      SET status = 'bought', bought_by = ${text(body.actor, 'anónimo')}, bought_at = NOW()
      WHERE id = ${id} AND house_id = ${house} AND status = 'pending'
      RETURNING *
    ), stock AS (
      INSERT INTO inventory_items (house_id, name, status, updated_by)
      SELECT house_id, name, 'have', bought_by FROM bought
      ON CONFLICT (house_id, lower(name))
      DO UPDATE SET status = 'have', updated_by = EXCLUDED.updated_by, updated_at = NOW()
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
