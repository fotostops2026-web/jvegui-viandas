"use client";

import { useCart } from "@/context/CartContext";
import { useEffect, useState } from "react";
import { applyPromos, formatPrice } from "@/lib/promos";
import { buildWhatsAppMessage, openWhatsApp } from "@/lib/whatsapp";
import { CheckoutFormData, Promo } from "@/types";
import { FiArrowLeft } from "react-icons/fi";
import Link from "next/link";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

const HORARIOS = [
  "10:00 - 12:00",
  "12:00 - 14:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
  "18:00 - 20:00",
  "A convenir",
];

export default function CheckoutPage() {
  const { items, clearCart } = useCart();
  const router = useRouter();
  const [promos, setPromos] = useState<Promo[]>([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<CheckoutFormData>({
    customerName: "",
    phone: "",
    deliveryType: "DELIVERY",
    address: "",
    preferredTime: HORARIOS[0],
    paymentMethod: "CASH",
  });

  useEffect(() => {
    fetch("/api/promos")
      .then((r) => r.json())
      .then(setPromos)
      .catch(() => {});
  }, []);

  const { subtotal, discountAmount, total, appliedPromos } = applyPromos(items, promos);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      toast.error("El carrito está vacío");
      return;
    }

    if (!form.customerName || !form.phone) {
      toast.error("Completá nombre y teléfono");
      return;
    }

    if (form.deliveryType === "DELIVERY" && !form.address) {
      toast.error("Ingresá tu dirección para el envío");
      return;
    }

    setLoading(true);

    try {
      // 1. Crear el pedido en la base de datos
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.customerName,
          phone: form.phone,
          items,
          subtotal,
          discountAmount,
          total,
          deliveryType: form.deliveryType,
          address: form.address || null,
          preferredTime: form.preferredTime || null,
          paymentMethod: form.paymentMethod,
        }),
      });

      if (!orderRes.ok) throw new Error("Error al registrar el pedido");
      const order = await orderRes.json();

      // 2. Si eligió MercadoPago, redirigir al checkout de MP
      if (form.paymentMethod === "MERCADOPAGO") {
        const prefRes = await fetch("/api/mercadopago/create-preference", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items,
            customerName: form.customerName,
            phone: form.phone,
            orderId: order.id,
          }),
        });

        if (!prefRes.ok) throw new Error("Error al iniciar MercadoPago");
        const { checkoutUrl } = await prefRes.json();

        clearCart();
        window.location.href = checkoutUrl;
        return;
      }

      // 3. Para Efectivo/Transferencia: enviar mensaje por WhatsApp
      const message = buildWhatsAppMessage(form, items, subtotal, discountAmount, total, appliedPromos);
      clearCart();
      openWhatsApp(message);

      router.push(`/checkout/success?orderId=${order.id}`);
    } catch (err) {
      console.error(err);
      toast.error("Ocurrió un error. Intentá de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-gray-500 text-lg">No tenés productos en el carrito</p>
        <Link href="/" className="btn-primary">Ver catálogo</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-10 max-w-5xl mx-auto">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary mb-8">
        <FiArrowLeft /> Volver al catálogo
      </Link>

      <h1 className="font-heading text-3xl font-bold text-primary mb-8">Confirmar pedido</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="card p-6 space-y-4">
            <h2 className="font-heading text-xl font-bold text-primary">Tus datos</h2>

            <div>
              <label className="label">Nombre completo *</label>
              <input
                name="customerName"
                value={form.customerName}
                onChange={handleChange}
                className="input-field"
                placeholder="María García"
                required
              />
            </div>

            <div>
              <label className="label">Teléfono (WhatsApp) *</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="input-field"
                placeholder="1140721819"
                required
              />
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <h2 className="font-heading text-xl font-bold text-primary">Entrega</h2>

            <div className="flex gap-3">
              {[
                { value: "DELIVERY", label: "🚚 Envío a domicilio" },
                { value: "PICKUP", label: "🏪 Retiro en local" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex-1 border-2 rounded-xl px-4 py-3 cursor-pointer text-center text-sm font-semibold transition-all
                    ${form.deliveryType === opt.value
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 hover:border-primary/40"
                    }`}
                >
                  <input
                    type="radio"
                    name="deliveryType"
                    value={opt.value}
                    checked={form.deliveryType === opt.value}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  {opt.label}
                </label>
              ))}
            </div>

            {form.deliveryType === "DELIVERY" && (
              <div>
                <label className="label">Dirección *</label>
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Av. Corrientes 1234, CABA"
                  required
                />
              </div>
            )}

            <div>
              <label className="label">Horario preferido</label>
              <select name="preferredTime" value={form.preferredTime} onChange={handleChange} className="input-field">
                {HORARIOS.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <h2 className="font-heading text-xl font-bold text-primary">Método de pago</h2>
            <div className="flex gap-3">
              {[
                { value: "MERCADOPAGO", label: "💳 MercadoPago" },
                { value: "CASH", label: "💵 Efectivo / Transferencia" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex-1 border-2 rounded-xl px-4 py-3 cursor-pointer text-center text-sm font-semibold transition-all
                    ${form.paymentMethod === opt.value
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 hover:border-primary/40"
                    }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={opt.value}
                    checked={form.paymentMethod === opt.value}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
            {loading
              ? "Procesando..."
              : form.paymentMethod === "MERCADOPAGO"
              ? "Pagar con MercadoPago →"
              : "Confirmar y enviar por WhatsApp →"
            }
          </button>
        </form>

        {/* Resumen del pedido */}
        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="font-heading text-xl font-bold text-primary mb-4">Resumen del pedido</h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={`${item.productId}-${item.size}`} className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {item.name} ({item.size}) × {item.qty}
                  </span>
                  <span className="font-semibold">{formatPrice(item.unitPrice * item.qty)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 mt-4 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-accent font-semibold">
                  <span>Descuento ({appliedPromos.join(", ")})</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-100">
                <span>Total</span>
                <span className="text-primary text-lg">{formatPrice(total)}</span>
              </div>
            </div>
          </div>

          <div className="bg-secondary/20 rounded-2xl p-4 text-sm text-primary">
            <p className="font-semibold mb-1">📱 ¿Cómo funciona?</p>
            {form.paymentMethod === "CASH" ? (
              <p>Al confirmar, abrimos WhatsApp con el detalle del pedido para coordinarlo con nosotras.</p>
            ) : (
              <p>Al confirmar, te redirigimos a MercadoPago para completar el pago de forma segura.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
