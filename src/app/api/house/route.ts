import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, text } from '@/lib/api';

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

  let code = text(body?.code).toUpperCase();
  if (body?.mode === 'create') {
    code = randomBytes(5).toString('hex').toUpperCase();
    await sql`
      WITH house AS (
        INSERT INTO houses (name, invite_code)
        VALUES (${text(body?.houseName, 'Mi Casa')}, ${code}) RETURNING id
      )
      INSERT INTO members (house_id, name, role) SELECT id, ${member}, 'admin' FROM house`;
  } else {
    const houses = await sql`SELECT id FROM houses WHERE invite_code = ${code}`;
    if (!houses[0]) return fail('Código no válido', 404);
    await sql`
      INSERT INTO members (house_id, name)
      SELECT ${houses[0].id}, ${member}
      WHERE NOT EXISTS (
        SELECT 1 FROM members WHERE house_id = ${houses[0].id} AND lower(name) = lower(${member})
      )`;
  }

  const store = await cookies();
  store.set('house_code', code, options);
  store.set('member_name', member, options);
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const store = await cookies();
  store.delete('house_code');
  store.delete('member_name');
  return NextResponse.json({ ok: true });
}
