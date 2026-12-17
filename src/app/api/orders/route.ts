import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { notifyGoogleSheets } from "@/lib/sheets";

// GET /api/orders — lista de pedidos (admin)
export async function GET(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {};
  if (status) where.orderStatus = status;
  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = new Date(from);
    if (to) where.createdAt.lte = new Date(to + "T23:59:59");
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(orders);
}

// POST /api/orders — crear nuevo pedido desde el checkout
export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    customerName,
    phone,
    items,
    subtotal,
    discountAmount,
    total,
    deliveryType,
    address,
    preferredTime,
    notes,
    paymentMethod,
  } = body;

  if (!customerName || !phone || !items?.length || !deliveryType || !paymentMethod) {
    return NextResponse.json({ error: "Faltan campos obligatorios" }, { status: 400 });
  }

  const order = await prisma.order.create({
    data: {
      customerName,
      phone,
      items,
      subtotal: subtotal ?? total,
      discountAmount: discountAmount ?? 0,
      total,
      deliveryType,
      address: address || null,
      preferredTime: preferredTime || null,
      notes: notes || null,
      paymentMethod,
    },
  });

  // Notificar a Google Sheets (no bloquea la respuesta si falla)
  notifyGoogleSheets(order).catch((err) =>
    console.error("[Sheets] Error al notificar:", err)
  );

  return NextResponse.json(order, { status: 201 });
}
