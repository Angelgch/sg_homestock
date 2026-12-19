import ExcelJS from 'exceljs';
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { requireAdmin } from '@/lib/api';

type Col = { header: string; key: string; width: number; date?: boolean; money?: boolean };

const stock: Record<string, string> = { have: 'Hay', low: 'Poco', out: 'No hay' };
const buy: Record<string, string> = { pending: 'Pendiente', bought: 'Comprado' };
// Excel no guarda zona horaria: se resta 5 h para que se vea la hora de Lima
const when = (v: unknown) => (v ? new Date(new Date(v as string).getTime() - 5 * 3600_000) : null);

function addSheet(wb: ExcelJS.Workbook, name: string, cols: Col[], rows: object[]) {
  const ws = wb.addWorksheet(name);
  ws.columns = cols.map(({ header, key, width, date, money }) => ({
    header, key, width,
    style: date ? { numFmt: 'dd/mm/yyyy hh:mm' } : money ? { numFmt: '"S/ "#,##0.00' } : {},
  }));
  ws.addRows(rows);
  ws.getRow(1).font = { bold: true };
  ws.views = [{ state: 'frozen', ySplit: 1 }];
}

export async function GET() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const h = admin.houseId;

  const [inventory, shopping, purchases, details, activity, members] = await Promise.all([
    sql`SELECT name, quantity_text, location, category, status, updated_by, updated_at
        FROM inventory_items WHERE house_id = ${h} ORDER BY name`,
    sql`SELECT name, quantity_text, price::float8 AS price, location, category, status,
               added_by, created_at, bought_by, bought_at
        FROM shopping_items WHERE house_id = ${h} ORDER BY created_at`,
    sql`SELECT id, created_at, buyer, total::float8 AS total
        FROM purchases WHERE house_id = ${h} ORDER BY created_at`,
    sql`SELECT p.id AS purchase_id, p.created_at, p.buyer, i.name, i.description, i.quantity,
               i.unit_price::float8 AS unit_price, (i.quantity * i.unit_price)::float8 AS subtotal
        FROM purchase_items i JOIN purchases p ON p.id = i.purchase_id
        WHERE p.house_id = ${h} ORDER BY p.created_at, i.id`,
    sql`SELECT created_at, actor, action, item_name
        FROM activity_log WHERE house_id = ${h} ORDER BY created_at`,
    sql`SELECT name, role, created_at FROM members WHERE house_id = ${h} ORDER BY name`,
  ]);

  const wb = new ExcelJS.Workbook();
  wb.creator = 'SG Homestock';

  addSheet(wb, 'Inventario', [
    { header: 'Producto', key: 'name', width: 26 },
    { header: 'Descripción', key: 'desc', width: 24 },
    { header: 'Ubicación', key: 'location', width: 16 },
    { header: 'Categoría', key: 'category', width: 16 },
    { header: 'Estado', key: 'status', width: 10 },
    { header: 'Actualizó', key: 'by', width: 16 },
    { header: 'Fecha', key: 'at', width: 18, date: true },
  ], inventory.map((r) => ({ name: r.name, desc: r.quantity_text, location: r.location, category: r.category, status: stock[r.status], by: r.updated_by, at: when(r.updated_at) })));

  addSheet(wb, 'Lista de compras', [
    { header: 'Producto', key: 'name', width: 26 },
    { header: 'Descripción', key: 'desc', width: 24 },
    { header: 'Precio', key: 'price', width: 12, money: true },
    { header: 'Ubicación', key: 'location', width: 16 },
    { header: 'Categoría', key: 'category', width: 16 },
    { header: 'Estado', key: 'status', width: 12 },
    { header: 'Agregó', key: 'added', width: 16 },
    { header: 'Fecha', key: 'created', width: 18, date: true },
    { header: 'Compró', key: 'boughtBy', width: 16 },
    { header: 'Fecha compra', key: 'boughtAt', width: 18, date: true },
  ], shopping.map((r) => ({ name: r.name, desc: r.quantity_text, price: r.price, location: r.location, category: r.category, status: buy[r.status], added: r.added_by, created: when(r.created_at), boughtBy: r.bought_by, boughtAt: when(r.bought_at) })));

  addSheet(wb, 'Compras', [
    { header: 'N.º', key: 'id', width: 8 },
    { header: 'Fecha', key: 'at', width: 18, date: true },
    { header: 'Compró', key: 'buyer', width: 16 },
    { header: 'Total', key: 'total', width: 14, money: true },
  ], purchases.map((r) => ({ id: r.id, at: when(r.created_at), buyer: r.buyer, total: r.total })));

  addSheet(wb, 'Detalle de compras', [
    { header: 'N.º compra', key: 'id', width: 11 },
    { header: 'Fecha', key: 'at', width: 18, date: true },
    { header: 'Compró', key: 'buyer', width: 16 },
    { header: 'Producto', key: 'name', width: 26 },
    { header: 'Descripción', key: 'desc', width: 24 },
    { header: 'Cantidad', key: 'qty', width: 10 },
    { header: 'Precio c/u', key: 'unit', width: 12, money: true },
    { header: 'Subtotal', key: 'sub', width: 12, money: true },
  ], details.map((r) => ({ id: r.purchase_id, at: when(r.created_at), buyer: r.buyer, name: r.name, desc: r.description, qty: r.quantity, unit: r.unit_price, sub: r.subtotal })));

  addSheet(wb, 'Movimientos', [
    { header: 'Fecha', key: 'at', width: 18, date: true },
    { header: 'Quién', key: 'actor', width: 16 },
    { header: 'Qué hizo', key: 'action', width: 26 },
    { header: 'Producto', key: 'item', width: 26 },
  ], activity.map((r) => ({ at: when(r.created_at), actor: r.actor, action: r.action, item: r.item_name })));

  addSheet(wb, 'Miembros', [
    { header: 'Nombre', key: 'name', width: 20 },
    { header: 'Rol', key: 'role', width: 12 },
    { header: 'Desde', key: 'at', width: 18, date: true },
  ], members.map((r) => ({ name: r.name, role: r.role === 'admin' ? 'Admin' : 'Miembro', at: when(r.created_at) })));

  const buffer = await wb.xlsx.writeBuffer();
  await sql`UPDATE houses SET last_export_at = NOW() WHERE id = ${h}`;

  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' });
  return new NextResponse(buffer as unknown as ArrayBuffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="sg_homestock_${day}.xlsx"`,
      'Cache-Control': 'no-store',
    },
  });
}
