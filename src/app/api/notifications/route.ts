import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail } from '@/lib/api';
import { getSession } from '@/lib/session';

// Avisos = movimientos de OTRAS personas de la casa. Lo "nuevo" es lo posterior a last_read_id.
export async function GET() {
  const s = await getSession();
  if (!s) return fail('Sin sesión', 401);
  const [items, count] = await Promise.all([
    sql`
      SELECT a.id::text AS id, a.actor, a.action, a.item_name, a.created_at,
             (a.id > m.last_read_id) AS unread
      FROM activity_log a JOIN members m ON m.id = ${s.memberId}
      WHERE a.house_id = ${s.houseId} AND a.actor IS DISTINCT FROM m.name
      ORDER BY a.id DESC LIMIT 15`,
    sql`
      SELECT COUNT(*)::int AS n
      FROM activity_log a JOIN members m ON m.id = ${s.memberId}
      WHERE a.house_id = ${s.houseId} AND a.id > m.last_read_id
        AND a.actor IS DISTINCT FROM m.name`,
  ]);
  return NextResponse.json({ unread: count[0].n, items });
}

// Marcar todo como leído
export async function POST() {
  const s = await getSession();
  if (!s) return fail('Sin sesión', 401);
  await sql`
    UPDATE members
    SET last_read_id = COALESCE((SELECT MAX(id) FROM activity_log WHERE house_id = ${s.houseId}), 0)
    WHERE id = ${s.memberId}`;
  return NextResponse.json({ ok: true });
}
