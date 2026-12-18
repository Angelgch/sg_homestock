import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getHouseId } from '@/lib/api';

// Los meses se cuentan con la hora de Lima
export async function GET() {
  const house = await getHouseId();

  const [months, products, buyers] = await Promise.all([
    // Últimos 12 meses; los meses sin compras salen con 0
    sql`
      SELECT to_char(m, 'YYYY-MM') AS month,
             COALESCE(SUM(p.total), 0)::float8 AS total,
             COUNT(p.id)::int AS purchases
      FROM generate_series(
             date_trunc('month', NOW() AT TIME ZONE 'America/Lima') - interval '11 months',
             date_trunc('month', NOW() AT TIME ZONE 'America/Lima'),
             interval '1 month') AS m
      LEFT JOIN purchases p
        ON p.house_id = ${house}
       AND date_trunc('month', p.created_at AT TIME ZONE 'America/Lima') = m
      GROUP BY m ORDER BY m`,
    sql`
      SELECT MIN(i.name) AS name,
             SUM(i.quantity * i.unit_price)::float8 AS spent,
             SUM(i.quantity)::int AS units
      FROM purchase_items i JOIN purchases p ON p.id = i.purchase_id
      WHERE p.house_id = ${house}
        AND (p.created_at AT TIME ZONE 'America/Lima')
            >= date_trunc('month', NOW() AT TIME ZONE 'America/Lima') - interval '11 months'
      GROUP BY lower(i.name) ORDER BY spent DESC LIMIT 8`,
    sql`
      SELECT COALESCE(buyer, 'anónimo') AS name, SUM(total)::float8 AS spent
      FROM purchases
      WHERE house_id = ${house}
        AND (created_at AT TIME ZONE 'America/Lima')
            >= date_trunc('month', NOW() AT TIME ZONE 'America/Lima') - interval '11 months'
      GROUP BY 1 ORDER BY spent DESC`,
  ]);

  return NextResponse.json({ months, products, buyers });
}
