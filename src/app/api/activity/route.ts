import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getHouseId } from '@/lib/api';

export async function GET() {
  const house = await getHouseId();
  const rows = await sql`
    SELECT id::text AS id, actor, action, item_name, created_at
    FROM activity_log WHERE house_id = ${house}
    ORDER BY created_at DESC LIMIT 10`;
  return NextResponse.json(rows);
}
