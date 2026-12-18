import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail } from '@/lib/api';
import { getSession } from '@/lib/session';

export async function GET() {
  const s = await getSession();
  if (!s) return fail('Sin sesión', 401);
  const members = await sql`
    SELECT id::text AS id, name, role FROM members
    WHERE house_id = ${s.houseId} ORDER BY role, lower(name)`;
  return NextResponse.json({
    me: { id: String(s.memberId), role: s.role },
    houseName: s.houseName,
    code: s.code,
    members,
  });
}
