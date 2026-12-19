import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, getHouseId, readBody, text } from '@/lib/api';

export async function GET() {
  const house = await getHouseId();
  const items = await sql`
    SELECT id::text AS id, name, status, price::float8 AS price,
           quantity_text AS description, location, category
    FROM shopping_items WHERE house_id = ${house} ORDER BY created_at`;
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const body = await readBody(req);
  const name = text(body.name).slice(0, 80);
  if (!name) return fail('Falta el nombre');
  const price = body.price == null ? null : Math.round(Number(body.price) * 100) / 100;
  if (price !== null && !(price >= 0 && price <= 100000)) return fail('Precio inválido');

  const house = await getHouseId();
  const rows = await sql`
    WITH item AS (
      INSERT INTO shopping_items (house_id, name, added_by, price, quantity_text, location, category)
      VALUES (${house}, ${name}, ${text(body.actor, 'anónimo')}, ${price},
              ${text(body.description).slice(0, 80) || null},
              (SELECT name FROM locations WHERE house_id = ${house} AND lower(name) = lower(${text(body.location)}::text)),
              (SELECT name FROM categories WHERE house_id = ${house} AND lower(name) = lower(${text(body.category)}::text)))
      ON CONFLICT (house_id, lower(name)) WHERE status = 'pending' DO NOTHING
      RETURNING *
    ), log AS (
      INSERT INTO activity_log (house_id, actor, action, item_name)
      SELECT house_id, added_by, 'agregó a compras', name FROM item
    )
    SELECT id::text AS id, name, status, price::float8 AS price,
           quantity_text AS description, location, category FROM item`;
  if (!rows[0]) return fail('Ya está en la lista', 409);
  return NextResponse.json(rows[0], { status: 201 });
}
