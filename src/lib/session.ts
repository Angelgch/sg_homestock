import { cookies } from 'next/headers';
import { sql } from './db';

export type Session = {
  memberId: number;
  member: string;
  role: 'admin' | 'member';
  houseId: number;
  houseName: string;
  code: string;
};

// La cookie guarda una llave secreta al azar; el nombre y el rol salen siempre de la base
export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get('member_token')?.value;
  if (!token) return null;
  const rows = await sql`
    SELECT m.id, m.name, m.role, h.id AS house_id, h.name AS house_name, h.invite_code
    FROM members m JOIN houses h ON h.id = m.house_id
    WHERE m.token = ${token}`;
  const r = rows[0];
  if (!r) return null;
  return {
    memberId: r.id,
    member: r.name,
    role: r.role === 'admin' ? 'admin' : 'member',
    houseId: r.house_id,
    houseName: r.house_name,
    code: r.invite_code,
  };
}
