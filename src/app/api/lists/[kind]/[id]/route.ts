import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, getHouseId, isId, text } from '@/lib/api';
import { KINDS, isKind } from '@/lib/lists';

type Context = { params: Promise<{ kind: string; id: string }> };

// Editar: cambia el nombre y también en los productos que la usaban
export async function PATCH(req: Request, { params }: Context) {
  const { kind, id } = await params;
  if (!isKind(kind) || !isId(id)) return fail('Datos inválidos', 404);
  const name = text((await req.json().catch(() => ({})))?.name).slice(0, 40);
  if (!name) return fail('Escribe un nombre');
  const { table, column } = KINDS[kind];

  try {
    const rows = await sql.query(
      `WITH old AS (SELECT name FROM ${table} WHERE id = $1 AND house_id = $2 AND NOT is_default),
            upd AS (UPDATE ${table} SET name = $3
                    WHERE id = $1 AND house_id = $2 AND NOT is_default
                    RETURNING id::text AS id, name, is_default),
            inv AS (UPDATE inventory_items SET ${column} = $3
                    WHERE house_id = $2 AND lower(${column}) = lower((SELECT name FROM old))),
            shop AS (UPDATE shopping_items SET ${column} = $3
                    WHERE house_id = $2 AND lower(${column}) = lower((SELECT name FROM old)))
       SELECT * FROM upd`,
      [id, await getHouseId(), name],
    );
    if (!rows[0]) return fail('Esta no se puede editar', 404);
    return NextResponse.json(rows[0]);
  } catch {
    return fail('Ya existe una con ese nombre', 409);
  }
}

// Eliminar: los productos solo pierden esa ubicación/categoría, no se borran
export async function DELETE(_req: Request, { params }: Context) {
  const { kind, id } = await params;
  if (!isKind(kind) || !isId(id)) return fail('Datos inválidos', 404);
  const { table, column } = KINDS[kind];

  const rows = await sql.query(
    `WITH del AS (DELETE FROM ${table} WHERE id = $1 AND house_id = $2 AND NOT is_default RETURNING name),
          inv AS (UPDATE inventory_items SET ${column} = NULL
                  WHERE house_id = $2 AND lower(${column}) IN (SELECT lower(name) FROM del)),
          shop AS (UPDATE shopping_items SET ${column} = NULL
                  WHERE house_id = $2 AND lower(${column}) IN (SELECT lower(name) FROM del))
     SELECT name FROM del`,
    [id, await getHouseId()],
  );
  if (!rows[0]) return fail('Esta no se puede eliminar', 404);
  return new NextResponse(null, { status: 204 });
}
