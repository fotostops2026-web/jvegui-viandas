import { Order } from "@prisma/client";
import { CartItem } from "@/types";

// ============================================================
// GOOGLE SHEETS — INTEGRACIÓN VÍA APPS SCRIPT
// ============================================================
// Pasos para configurar:
// 1. Creá un Google Sheet para registrar los pedidos
// 2. En Google Sheets, abrí Extensiones > Apps Script
// 3. Pegá el siguiente código:
//
//    function doPost(e) {
//      const data = JSON.parse(e.postData.contents);
//      const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
//      sheet.appendRow([
//        data.fecha, data.cliente, data.telefono, data.productos,
//        data.subtotal, data.descuento, data.total, data.entrega,
//        data.direccion, data.horario, data.pago, data.estadoPago,
//        data.estadoPedido
//      ]);
//      return ContentService.createTextOutput(JSON.stringify({ ok: true }))
//        .setMimeType(ContentService.MimeType.JSON);
//    }
//
// 4. Desplegá como Web App (Ejecutar como: yo, Acceso: Cualquiera)
// 5. Copiá la URL y pegala en .env.local:
//    GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/XXXX/exec
// ============================================================

export async function notifyGoogleSheets(order: Order): Promise<void> {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;

  // Si no está configurado, simplemente no hace nada
  if (!webhookUrl) {
    console.log("[Sheets] GOOGLE_SHEETS_WEBHOOK_URL no configurado — omitiendo");
    return;
  }

  const items = Array.isArray(order.items) ? order.items as unknown as CartItem[] : [];
  const itemsStr = items
    .map((i) => `${i.name} (${i.size}) x${i.qty} = $${i.unitPrice * i.qty}`)
    .join(" | ");

  const payload = {
    fecha: new Date(order.createdAt).toLocaleString("es-AR"),
    cliente: order.customerName,
    telefono: order.phone,
    productos: itemsStr,
    subtotal: order.subtotal,
    descuento: order.discountAmount,
    total: order.total,
    entrega: order.deliveryType === "DELIVERY" ? "Envío a domicilio" : "Retiro en local",
    direccion: order.address ?? "-",
    horario: order.preferredTime ?? "-",
    pago: order.paymentMethod === "MERCADOPAGO" ? "MercadoPago" : "Efectivo/Transferencia",
    estadoPago: order.paymentStatus,
    estadoPedido: order.orderStatus,
  };

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`Sheets webhook respondió ${res.status}`);
  }
}
