import { NextResponse } from 'next/server';
import { getSession, type Session } from './session';

export const fail = (error: string, status = 400) =>
  NextResponse.json({ error }, { status });

async function requireSession() {
  const session = await getSession();
  if (!session) throw new Error('Sin sesión');
  return session;
}

export async function getHouseId(): Promise<number> {
  return (await requireSession()).houseId;
}

// El autor sale de la sesión, no de lo que envíe el navegador
export async function readBody(req: Request): Promise<Record<string, unknown>> {
  const body = await req.json().catch(() => null);
  const { member } = await requireSession();
  return { ...(body && typeof body === 'object' ? body : {}), actor: member };
}

// Para acciones que solo puede hacer el admin
export async function requireAdmin(): Promise<Session | NextResponse> {
  const session = await getSession();
  if (!session) return fail('Sin sesión', 401);
  if (session.role !== 'admin') return fail('Solo el admin puede hacer esto', 403);
  return session;
}

export const text = (value: unknown, fallback = '') =>
  (typeof value === 'string' && value.trim()) || fallback;

export const isId = (id: string) => /^\d{1,9}$/.test(id);
