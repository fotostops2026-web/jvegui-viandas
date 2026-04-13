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
      const eligibleItems = items.filter((i) => {
        if (cond.productId) return i.productId === cond.productId;
        return true;
      });

      const totalQty = eligibleItems.reduce((sum, i) => sum + i.qty, 0);

      if (totalQty >= cond.minQty) {
        const eligibleSubtotal = eligibleItems.reduce((s, i) => s + i.unitPrice * i.qty, 0);

        if (disc.type === "percent") {
          // Descuento porcentual: ej. 15% off
          discountAmount += (eligibleSubtotal * disc.value) / 100;
        } else if (disc.type === "fixed") {
          // Descuento monto fijo: ej. $500 menos
          discountAmount += disc.value;
        } else if (disc.type === "fixed_total") {
          // Precio total fijo: ej. 7 tartas = $X en total
          // El descuento es la diferencia entre el subtotal real y el precio fijo
          const savings = eligibleSubtotal - disc.value;
          if (savings > 0) discountAmount += savings;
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
