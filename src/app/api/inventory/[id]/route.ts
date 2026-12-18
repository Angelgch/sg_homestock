import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, getHouseId, isId, readBody, text } from '@/lib/api';

type Context = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Context) {
  const { id } = await params;
  const body = await readBody(req);
  const status = text(body.status);
  if (!isId(id)) return fail('Id inválido');
  if (!['have', 'low', 'out'].includes(status)) return fail('Estado inválido');
  const action = { have: 'marcó que hay', low: 'marcó que queda poco', out: 'marcó que ya no queda' }[status as 'have' | 'low' | 'out'];

  const house = await getHouseId();
  const rows = await sql`
    WITH item AS (
      UPDATE inventory_items
      SET status = ${status}, updated_by = ${text(body.actor, 'anónimo')}, updated_at = NOW()
      WHERE id = ${id} AND house_id = ${house}
      RETURNING *
    ), log AS (
      INSERT INTO activity_log (house_id, actor, action, item_name)
      SELECT house_id, updated_by, ${action}::text, name FROM item
    )
    SELECT id::text AS id, name, category, location, status FROM item`;
  if (!rows[0]) return fail('No encontrado', 404);
  return NextResponse.json(rows[0]);
}

export async function DELETE(_req: Request, { params }: Context) {
  const { id } = await params;
  if (!isId(id)) return fail('Id inválido');
  const house = await getHouseId();
  const rows = await sql`
    DELETE FROM inventory_items WHERE id = ${id} AND house_id = ${house} RETURNING id`;
  if (!rows[0]) return fail('No encontrado', 404);
  return new NextResponse(null, { status: 204 });
}
