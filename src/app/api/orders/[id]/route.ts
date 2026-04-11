import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import { prisma } from "@/lib/prisma";
import { OrderStatus, PaymentStatus } from "@prisma/client";

// PATCH /api/orders/:id — actualizar estado del pedido
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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
