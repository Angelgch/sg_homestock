import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, requireAdmin, text } from '@/lib/api';

// Cambiar el código de invitación (solo admin)
export async function POST() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const code = randomBytes(5).toString('hex').toUpperCase();
  await sql`UPDATE houses SET invite_code = ${code} WHERE id = ${admin.houseId}`;
  return NextResponse.json({ code });
}

// Eliminar la casa y todos sus datos (solo admin, escribiendo el nombre)
export async function DELETE(req: Request) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const body = await req.json().catch(() => ({}));
  if (text(body?.confirm).toLowerCase() !== admin.houseName.toLowerCase()) {
    return fail('El nombre no coincide');
  }
  await sql`DELETE FROM houses WHERE id = ${admin.houseId}`;
  (await cookies()).delete('member_token');
  return NextResponse.json({ ok: true });
}
