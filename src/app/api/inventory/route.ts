import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, getHouseId, readBody, text } from '@/lib/api';

export async function GET() {
  const house = await getHouseId();
  const items = await sql`
    SELECT id::text AS id, name, category, location, status, quantity_text
    FROM inventory_items WHERE house_id = ${house} ORDER BY name`;
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const body = await readBody(req);
  const name = text(body.name);
  const location = text(body.location, 'alacena');
  const status = text(body.status, 'have');
  if (!name) return fail('Falta el nombre');
  if (!['refri', 'alacena', 'congelador'].includes(location)) return fail('Ubicación inválida');
  if (!['have', 'low', 'out'].includes(status)) return fail('Estado inválido');

  const house = await getHouseId();
  const rows = await sql`
    WITH item AS (
      INSERT INTO inventory_items (house_id, name, category, location, status, updated_by)
      VALUES (${house}, ${name}, ${text(body.category, 'otros')}, ${location}, ${status}, ${text(body.actor, 'anónimo')})
      ON CONFLICT (house_id, lower(name)) DO NOTHING
      RETURNING *
    ), log AS (
      INSERT INTO activity_log (house_id, actor, action, item_name)
      SELECT house_id, updated_by, 'creó', name FROM item
    )
    SELECT id::text AS id, name, category, location, status FROM item`;
  if (!rows[0]) return fail('Ese producto ya existe', 409);
  return NextResponse.json(rows[0], { status: 201 });
}
