import { cookies } from 'next/headers';
import { sql } from './db';

// La cookie guarda el código; la casa se verifica siempre en la base
export async function getSession() {
  const store = await cookies();
  const code = store.get('house_code')?.value;
  const member = store.get('member_name')?.value;
  if (!code || !member) return null;
  const rows = await sql`SELECT id, name, invite_code FROM houses WHERE invite_code = ${code}`;
  if (!rows[0]) return null;
  return { houseId: rows[0].id as number, houseName: rows[0].name as string, code, member };
}
