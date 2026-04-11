import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import MercadoPagoConfig, { Preference } from "mercadopago";
import { CartItem } from "@/types";

// ============================================================
// MERCADOPAGO — CONFIGURACIÓN
// ============================================================
// Para activar los pagos reales, pegá tu Access Token de
// MercadoPago en el archivo .env.local:
//   MERCADOPAGO_ACCESS_TOKEN=APP_USR-XXXXXXXXXX
// Obtenelo en: https://www.mercadopago.com.ar/developers
//   > Credenciales > Credenciales de producción
// ============================================================

// POST /api/mercadopago/create-preference
// Recibe los items del carrito y datos del pedido,
// crea una preferencia de pago y devuelve la URL de checkout.
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { items, customerName, phone, orderId } = body as {
    items: CartItem[];
    customerName: string;
    phone: string;
    orderId: string;
  };

  if (!items?.length || !orderId) {
    return NextResponse.json({ error: "Faltan datos del pedido" }, { status: 400 });
  }

  // Inicializar cliente de MercadoPago con el Access Token del entorno
  const client = new MercadoPagoConfig({
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN ?? "",
    options: { timeout: 5000 },
  });

  const preference = new Preference(client);

  const result = await preference.create({
    body: {
      items: items.map((item) => ({
        id: item.productId,
        title: `${item.name} (${item.size})`,
        quantity: item.qty,
        unit_price: item.unitPrice,
        currency_id: "ARS",
      })),
      payer: {
        name: customerName,
        phone: { area_code: "549", number: phone },
      },
      external_reference: orderId,
      // URLs de retorno después del pago
      back_urls: {
        success: `${process.env.NEXTAUTH_URL}/checkout/success?orderId=${orderId}`,
        failure: `${process.env.NEXTAUTH_URL}/checkout/failure?orderId=${orderId}`,
        pending: `${process.env.NEXTAUTH_URL}/checkout/pending?orderId=${orderId}`,
      },
      auto_return: "approved",
      // URL del webhook (ver /api/mercadopago/webhook)
      notification_url: `${process.env.NEXTAUTH_URL}/api/mercadopago/webhook`,
    },
  });

  return NextResponse.json({ checkoutUrl: result.init_point });
}
