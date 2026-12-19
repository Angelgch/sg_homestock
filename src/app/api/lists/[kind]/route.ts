import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, getHouseId, text } from '@/lib/api';
import { KINDS, isKind } from '@/lib/lists';

type Context = { params: Promise<{ kind: string }> };

export async function POST(req: Request, { params }: Context) {
  const { kind } = await params;
  if (!isKind(kind)) return fail('Lista inválida', 404);
  const name = text((await req.json().catch(() => ({})))?.name).slice(0, 40);
  if (!name) return fail('Escribe un nombre');

  const rows = await sql.query(
    `INSERT INTO ${KINDS[kind].table} (house_id, name) VALUES ($1, $2)
     ON CONFLICT (house_id, lower(name)) DO NOTHING
     RETURNING id::text AS id, name, is_default`,
    [await getHouseId(), name],
  );
  if (!rows[0]) return fail('Ya existe', 409);
  return NextResponse.json(rows[0], { status: 201 });
}
