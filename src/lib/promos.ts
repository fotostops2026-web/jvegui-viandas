import { CartItem, Promo } from "@/types";

// Aplica las promos activas al carrito y devuelve el descuento total
export function applyPromos(
  items: CartItem[],
  promos: Promo[]
): { subtotal: number; discountAmount: number; total: number; appliedPromos: string[] } {
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);

  let discountAmount = 0;
  const appliedPromos: string[] = [];

  for (const promo of promos) {
    if (!promo.active) continue;

    const cond = promo.condition;
    const disc = promo.discount;

    if (cond.type === "quantity" && cond.minQty) {
      // Contar items que coinciden con la condición
      const eligibleItems = items.filter((i) => {
        if (cond.category) {
          // La categoría se filtra por nombre del item — en producción
          // conviene que el CartItem incluya la categoría del producto
          return true; // simplificado: aplica a todos los items
        }
        if (cond.productId) return i.productId === cond.productId;
        return true;
      });

      const totalQty = eligibleItems.reduce((sum, i) => sum + i.qty, 0);

      if (totalQty >= cond.minQty) {
        const eligibleSubtotal = eligibleItems.reduce((s, i) => s + i.unitPrice * i.qty, 0);

        if (disc.type === "percent") {
          discountAmount += (eligibleSubtotal * disc.value) / 100;
        } else if (disc.type === "fixed") {
          discountAmount += disc.value;
        }

        appliedPromos.push(promo.name);
      }
    }
  }

  const total = Math.max(0, subtotal - discountAmount);
  return { subtotal, discountAmount, total, appliedPromos };
}

// Formatea precio en pesos argentinos
export function formatPrice(value: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
  }).format(value);
}
