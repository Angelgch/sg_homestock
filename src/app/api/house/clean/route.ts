import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { fail, requireAdmin, text } from '@/lib/api';

// Deja la casa en cero: borra los datos, pero conserva miembros, ubicaciones y categorías
export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;

  const body = await req.json().catch(() => ({}));
  if (text(body?.confirm) !== 'LIMPIAR') return fail('Escribe LIMPIAR para confirmar');

  // Seguridad: solo si se descargó el Excel hace menos de 30 minutos
  const check = await sql`
    SELECT (last_export_at IS NOT NULL AND last_export_at > NOW() - interval '30 minutes') AS ok
    FROM houses WHERE id = ${admin.houseId}`;
  if (!check[0]?.ok) return fail('Primero descarga el Excel (vale por 30 minutos).', 409);

  const h = admin.houseId;
  await sql`
    WITH inv AS (DELETE FROM inventory_items WHERE house_id = ${h}),
         shop AS (DELETE FROM shopping_items WHERE house_id = ${h}),
         buys AS (DELETE FROM purchases WHERE house_id = ${h}),
         logs AS (DELETE FROM activity_log WHERE house_id = ${h}),
         done AS (UPDATE houses SET last_export_at = NULL WHERE id = ${h})
    UPDATE members SET last_read_id = 0 WHERE house_id = ${h}`;
  await sql`
    INSERT INTO activity_log (house_id, actor, action, item_name)
    VALUES (${h}, ${admin.member}, 'limpió los datos de la casa', 'todo')`;
  return NextResponse.json({ ok: true });
}
