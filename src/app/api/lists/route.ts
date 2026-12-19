import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getHouseId } from '@/lib/api';

export async function GET() {
  const house = await getHouseId();
  const [locations, categories] = await Promise.all([
    sql`SELECT id::text AS id, name, is_default FROM locations WHERE house_id = ${house} ORDER BY lower(name)`,
    sql`SELECT id::text AS id, name, is_default FROM categories WHERE house_id = ${house} ORDER BY lower(name)`,
  ]);
  return NextResponse.json({ locations, categories });
}
