import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import MercadoPagoConfig, { Payment } from "mercadopago";
import { prisma } from "@/lib/prisma";

// ============================================================
// MERCADOPAGO — WEBHOOK
// ============================================================
// Este endpoint recibe notificaciones de MercadoPago cuando
// un pago es aprobado, rechazado o está pendiente.
//
// En MercadoPago Developer > Tu app > Webhooks, configurá:
//   URL: https://TU_DOMINIO.vercel.app/api/mercadopago/webhook
//   Eventos: payment
// ============================================================

export async function POST(req: NextRequest) {
  const body = await req.json();

  // MercadoPago envía { type: "payment", data: { id: "..." } }
  if (body.type !== "payment") {
    return NextResponse.json({ ok: true });
  }

  const paymentId = body.data?.id;
  if (!paymentId) return NextResponse.json({ ok: true });

  try {
    const client = new MercadoPagoConfig({
      accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN ?? "",
    });

    const paymentClient = new Payment(client);
    const payment = await paymentClient.get({ id: paymentId });

    const orderId = payment.external_reference;
    const status = payment.status; // "approved" | "rejected" | "pending"

    if (!orderId) return NextResponse.json({ ok: true });

    await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: status === "approved" ? "PAID" : status === "rejected" ? "FAILED" : "PENDING",
        mpPaymentId: String(paymentId),
        ...(status === "approved" ? { orderStatus: "PREPARING" } : {}),
      },
    });

    console.log(`[MP Webhook] Pedido ${orderId} → pago ${status}`);
  } catch (err) {
    console.error("[MP Webhook] Error:", err);
    // Devolvemos 200 igual para que MP no reintente
  }

  return NextResponse.json({ ok: true });
}
