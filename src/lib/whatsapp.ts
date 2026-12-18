import { CartItem, CheckoutFormData } from "@/types";
import { formatPrice } from "./promos";

const WHATSAPP_NUMBER = "5491140721819"; // Número de JVEGUI

export function buildWhatsAppMessage(
  formData: CheckoutFormData,
  items: CartItem[],
  subtotal: number,
  discountAmount: number,
  total: number,
  appliedPromos: string[]
): string {
  const lines: string[] = [];

  lines.push("🥗 *Nuevo pedido — JVEGUI Viandas Saludables*");
  lines.push("─────────────────────────");
  lines.push(`👤 *Cliente:* ${formData.customerName}`);
  lines.push(`📱 *Teléfono:* ${formData.phone}`);
  lines.push("");
  lines.push("🛒 *Productos:*");

  for (const item of items) {
    const subtotalItem = item.unitPrice * item.qty;
    const size = item.size && item.size !== "unico" ? ` (${item.size})` : "";
    lines.push(`  • ${item.name}${size} x${item.qty} = ${formatPrice(subtotalItem)}`);
  }

  lines.push("");
  lines.push(`💰 Subtotal: ${formatPrice(subtotal)}`);

  if (discountAmount > 0) {
    lines.push(`🎁 Descuento (${appliedPromos.join(", ")}): -${formatPrice(discountAmount)}`);
  }

  lines.push(`✅ *Total: ${formatPrice(total)}*`);
  lines.push("");

  if (formData.deliveryType === "DELIVERY") {
    lines.push(`🚚 *Entrega a domicilio*`);
    lines.push(`📍 Dirección: ${formData.address}`);
  } else {
    lines.push(`🏪 *Retiro en local*`);
  }

  if (formData.preferredTime) {
    lines.push(`⏰ Horario preferido: ${formData.preferredTime}`);
  }

  lines.push("");
  const payLabel =
    formData.paymentMethod === "TRANSFER"
      ? "Transferencia (alias: jvegui)"
      : "Efectivo";
  lines.push(`💳 *Pago:* ${payLabel}`);

  if (formData.notes?.trim()) {
    lines.push("");
    lines.push(`📝 *Notas:* ${formData.notes.trim()}`);
  }

  return lines.join("\n");
}

export function openWhatsApp(message: string): void {
  const encoded = encodeURIComponent(message);
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`, "_blank");
}
