import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, isId, requireAdmin, text } from '@/lib/api';

type Context = { params: Promise<{ id: string }> };

// Cambiar el rol de un miembro
export async function PATCH(req: Request, { params }: Context) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const { id } = await params;
  const role = text((await req.json().catch(() => ({})))?.role);
  if (!isId(id)) return fail('Id inválido');
  if (!['admin', 'member'].includes(role)) return fail('Rol inválido');

  const rows = await sql`
    UPDATE members SET role = ${role}::text
    WHERE id = ${id} AND house_id = ${admin.houseId}
      AND (${role}::text = 'admin' OR role <> 'admin'
           OR (SELECT COUNT(*) FROM members WHERE house_id = ${admin.houseId} AND role = 'admin') > 1)
    RETURNING id`;
  if (!rows[0]) return fail('No se pudo cambiar. Debe quedar al menos un admin.', 409);
  return NextResponse.json({ ok: true });
}

// Quitar a un miembro de la casa (no a uno mismo)
export async function DELETE(_req: Request, { params }: Context) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const { id } = await params;
  if (!isId(id)) return fail('Id inválido');
  const rows = await sql`
    DELETE FROM members
    WHERE id = ${id} AND house_id = ${admin.houseId} AND id <> ${admin.memberId}
    RETURNING id`;
  if (!rows[0]) return fail('No se pudo quitar', 404);
  return new NextResponse(null, { status: 204 });
}
