import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, text } from '@/lib/api';
import { getSession } from '@/lib/session';

const options = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  maxAge: 60 * 60 * 24 * 365,
  path: '/',
};

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const member = text(body?.member).slice(0, 40);
  if (!member) return fail('Escribe tu nombre');
  const token = randomBytes(24).toString('hex');

  if (body?.mode === 'create') {
    const code = randomBytes(5).toString('hex').toUpperCase();
    await sql`
      WITH house AS (
        INSERT INTO houses (name, invite_code)
        VALUES (${text(body?.houseName, 'Mi Casa')}, ${code}) RETURNING id
      ), locs AS (
        INSERT INTO locations (house_id, name, is_default)
        SELECT house.id, v.name, v.name = 'alacena'
        FROM house, (VALUES ('refri'), ('alacena'), ('congelador')) AS v(name)
      ), cats AS (
        INSERT INTO categories (house_id, name, is_default) SELECT id, 'otros', TRUE FROM house
      )
      INSERT INTO members (house_id, name, role, token)
      SELECT id, ${member}::text, 'admin', ${token}::text FROM house`;
  } else {
    const code = text(body?.code).toUpperCase();
    const houses = await sql`SELECT id FROM houses WHERE invite_code = ${code}`;
    if (!houses[0]) return fail('Código no válido', 404);
    const id = houses[0].id;

    // Miembro anterior a esta fase (sin llave): se reclama con su mismo nombre
    const claimed = await sql`
      UPDATE members SET token = ${token}
      WHERE house_id = ${id} AND lower(name) = lower(${member}) AND token IS NULL
      RETURNING id`;
    if (!claimed[0]) {
      const added = await sql`
        INSERT INTO members (house_id, name, token, last_read_id)
        VALUES (${id}, ${member}, ${token},
                COALESCE((SELECT MAX(id) FROM activity_log WHERE house_id = ${id}), 0))
        ON CONFLICT (house_id, lower(name)) DO NOTHING
        RETURNING id`;
      if (!added[0]) return fail('Ese nombre ya está en uso en esta casa', 409);
    }
  }

  const store = await cookies();
  store.set('member_token', token, options);
  store.delete('house_code');
  store.delete('member_name');
  return NextResponse.json({ ok: true });
}

// Salir de la casa
export async function DELETE() {
  const session = await getSession();
  if (session) {
    if (session.role === 'admin') {
      const admins = await sql`
        SELECT COUNT(*)::int AS n FROM members WHERE house_id = ${session.houseId} AND role = 'admin'`;
      if (admins[0].n <= 1) {
        return fail('Eres el único admin. Haz admin a otro miembro o elimina la casa.', 409);
      }
    }
    await sql`DELETE FROM members WHERE id = ${session.memberId}`;
  }
  (await cookies()).delete('member_token');
  return NextResponse.json({ ok: true });
}
