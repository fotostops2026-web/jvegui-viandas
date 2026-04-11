"use client";

import { useCart } from "@/context/CartContext";
import { FiX, FiTrash2, FiMinus, FiPlus, FiShoppingBag } from "react-icons/fi";
import { formatPrice, applyPromos } from "@/lib/promos";
import { ProductSize, Promo } from "@/types";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CartSidebar() {
  const { items, isOpen, closeCart, updateQty, removeItem, totalItems } = useCart();
  const [promos, setPromos] = useState<Promo[]>([]);

  useEffect(() => {
    fetch("/api/promos")
      .then((r) => r.json())
      .then(setPromos)
      .catch(() => {});
  }, []);

  const { subtotal, discountAmount, total, appliedPromos } = applyPromos(items, promos);

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 transition-opacity"
          onClick={closeCart}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed right-0 top-0 h-full w-full max-w-sm bg-cream z-50 shadow-2xl flex flex-col
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-secondary/30">
          <h2 className="font-heading text-xl text-primary font-bold flex items-center gap-2">
            <FiShoppingBag /> Mi pedido
            {totalItems > 0 && (
              <span className="text-sm font-body font-semibold text-gray-500">({totalItems})</span>
            )}
          </h2>
          <button onClick={closeCart} className="p-1.5 hover:bg-secondary/30 rounded-full transition-colors">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <FiShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="font-semibold">El carrito está vacío</p>
              <p className="text-sm mt-1">Agregá productos del catálogo</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={`${item.productId}-${item.size}`} className="bg-white rounded-xl p-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{item.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{item.size} · {formatPrice(item.unitPrice)} c/u</p>
                </div>

                {/* Controles de cantidad */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => updateQty(item.productId, item.size as ProductSize, item.qty - 1)}
                    className="w-6 h-6 rounded-full bg-secondary/40 hover:bg-secondary flex items-center justify-center"
                  >
                    <FiMinus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold">{item.qty}</span>
                  <button
                    onClick={() => updateQty(item.productId, item.size as ProductSize, item.qty + 1)}
                    className="w-6 h-6 rounded-full bg-secondary/40 hover:bg-secondary flex items-center justify-center"
                  >
                    <FiPlus className="w-3 h-3" />
                  </button>
                </div>

                <div className="text-right min-w-[60px]">
                  <p className="text-sm font-bold text-primary">{formatPrice(item.unitPrice * item.qty)}</p>
                </div>

                <button
                  onClick={() => removeItem(item.productId, item.size as ProductSize)}
                  className="text-gray-300 hover:text-accent transition-colors"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer con totales */}
        {items.length > 0 && (
          <div className="border-t border-secondary/30 px-5 py-4 space-y-3">
            {appliedPromos.length > 0 && (
              <div className="bg-secondary/20 rounded-lg px-3 py-2 text-sm">
                <span className="text-primary font-semibold">🎁 Promo aplicada: </span>
                <span>{appliedPromos.join(", ")}</span>
              </div>
            )}

            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-accent font-semibold">
                  <span>Descuento</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base pt-1 border-t border-gray-100">
                <span>Total</span>
                <span className="text-primary">{formatPrice(total)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="btn-primary w-full block text-center"
            >
              Confirmar pedido →
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
