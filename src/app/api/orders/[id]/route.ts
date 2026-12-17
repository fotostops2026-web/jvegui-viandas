import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { OrderStatus, PaymentStatus } from "@prisma/client";

// GET /api/orders/:id — detalle completo de un pedido
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id } });

  if (!order) {
    return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 });
  }

  return NextResponse.json(order);
}

// PATCH /api/orders/:id — actualizar estado del pedido
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json();
  const { orderStatus, paymentStatus } = body as {
    orderStatus?: OrderStatus;
    paymentStatus?: PaymentStatus;
  };

  const order = await prisma.order.update({
    where: { id },
    data: {
      ...(orderStatus ? { orderStatus } : {}),
      ...(paymentStatus ? { paymentStatus } : {}),
    },
  });

  return NextResponse.json(order);
}
