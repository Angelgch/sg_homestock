import { NextResponse } from 'next/server';
import { sql } from './db';

// Temporal: hasta la Fase 5 todo pertenece a la casa de prueba
export async function getHouseId(): Promise<number> {
  const rows = await sql`SELECT id FROM houses WHERE invite_code = 'CASA01'`;
  if (!rows[0]) throw new Error('No existe la casa CASA01');
  return rows[0].id;
}

export async function readBody(req: Request): Promise<Record<string, unknown>> {
  const body = await req.json().catch(() => null);
  return body && typeof body === 'object' ? body : {};
}

export const text = (value: unknown, fallback = '') =>
  (typeof value === 'string' && value.trim()) || fallback;

export const isId = (id: string) => /^\d{1,9}$/.test(id);

export const fail = (error: string, status = 400) =>
  NextResponse.json({ error }, { status });
