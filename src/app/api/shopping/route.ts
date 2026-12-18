import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, getHouseId, readBody, text } from '@/lib/api';

export async function GET() {
  const house = await getHouseId();
  const items = await sql`
    SELECT id::text AS id, name, status
    FROM shopping_items WHERE house_id = ${house} ORDER BY created_at`;
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const body = await readBody(req);
  const name = text(body.name);
  if (!name) return fail('Falta el nombre');

  const house = await getHouseId();
  const rows = await sql`
    WITH item AS (
      INSERT INTO shopping_items (house_id, name, added_by)
      VALUES (${house}, ${name}, ${text(body.actor, 'anónimo')})
      ON CONFLICT (house_id, lower(name)) WHERE status = 'pending' DO NOTHING
      RETURNING *
    ), log AS (
      INSERT INTO activity_log (house_id, actor, action, item_name)
      SELECT house_id, added_by, 'agregó a compras', name FROM item
    )
    SELECT id::text AS id, name, status FROM item`;
  if (!rows[0]) return fail('Ya está en la lista', 409);
  return NextResponse.json(rows[0], { status: 201 });
}
