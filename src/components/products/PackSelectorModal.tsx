"use client";

import { Product, ProductSize } from "@/types";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/promos";
import Image from "next/image";
import { FiX, FiMinus, FiPlus } from "react-icons/fi";
import toast from "react-hot-toast";

interface PackSelectorModalProps {
  pack: Product;
  onClose: () => void;
}

interface Selection {
  productId: string;
  name: string;
  imageUrl: string | null;
  qty: number;
}

// Detecta cuántas unidades incluye el pack buscando cualquier número en el nombre
// Ej: "Pack 7 viandas" → 7, "Pack 14 viandas" → 14
function detectPackSize(product: Product): number {
  const match = product.name.match(/\b(\d+)\b/);
  if (match) return parseInt(match[1]);
  // Si no hay número en el nombre, buscar en descripción
  const descMatch = product.description.match(/\b(\d+)\b/);
  if (descMatch) return parseInt(descMatch[1]);
  return 7; // default
}

export default function PackSelectorModal({ pack, onClose }: PackSelectorModalProps) {
  const { addItem, openCart } = useCart();
  const [viandas, setViandas] = useState<Product[]>([]);
  const [selections, setSelections] = useState<Record<string, Selection>>({});
  const packSize = detectPackSize(pack);
  const packPrice = (pack.prices as Record<string, number>).unico ?? Object.values(pack.prices as Record<string, number>)[0] ?? 0;

  const totalSelected = Object.values(selections).reduce((sum, s) => sum + s.qty, 0);
  const remaining = packSize - totalSelected;

  useEffect(() => {
    fetch("/api/products?category=Viandas")
      .then((r) => r.json())
      .then(setViandas)
      .catch(() => {});
  }, []);

  const increment = (product: Product) => {
    if (remaining <= 0) return;
    setSelections((prev) => ({
      ...prev,
      [product.id]: {
        productId: product.id,
        name: product.name,
        imageUrl: product.imageUrl,
        qty: (prev[product.id]?.qty ?? 0) + 1,
      },
    }));
  };

  const decrement = (product: Product) => {
    const current = selections[product.id]?.qty ?? 0;
    if (current <= 0) return;
    setSelections((prev) => {
      const updated = { ...prev };
      if (current === 1) delete updated[product.id];
      else updated[product.id] = { ...updated[product.id], qty: current - 1 };
      return updated;
    });
  };

  const handleConfirm = () => {
    if (totalSelected < packSize) {
      toast.error(`Elegí ${remaining} vianda${remaining !== 1 ? "s" : ""} más`);
      return;
    }

    // Agregar el pack como un item con nombre descriptivo
    const selectedNames = Object.values(selections)
      .map((s) => `${s.name} x${s.qty}`)
      .join(", ");

    addItem({
      productId: pack.id,
      name: `${pack.name} (${selectedNames})`,
      size: "unico" as ProductSize,
      qty: 1,
      unitPrice: packPrice,
    });

    toast.success(`Pack agregado: ${pack.name}`);
    openCart();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-heading text-xl font-bold text-primary">{pack.name}</h2>
            <p className="text-sm text-gray-500">
              Elegí {packSize} viandas — {totalSelected}/{packSize} seleccionadas
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Barra de progreso */}
        <div className="px-5 pt-3">
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 rounded-full"
              style={{ width: `${(totalSelected / packSize) * 100}%` }}
            />
          </div>
          {remaining > 0 ? (
            <p className="text-xs text-gray-400 mt-1">Faltan {remaining} vianda{remaining !== 1 ? "s" : ""}</p>
          ) : (
            <p className="text-xs text-green-600 font-semibold mt-1">¡Listo! Ya elegiste todas tus viandas</p>
          )}
        </div>

        {/* Lista de viandas */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {viandas.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Cargando viandas...</p>
          ) : (
            viandas.map((v) => {
              const qty = selections[v.id]?.qty ?? 0;
              return (
                <div key={v.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-secondary transition-colors">
                  {/* Imagen */}
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-secondary/10 shrink-0">
                    {v.imageUrl ? (
                      <Image src={v.imageUrl} alt={v.name} fill className="object-contain p-1" />
                    ) : (
                      <div className="flex items-center justify-center h-full text-2xl">🥗</div>
                    )}
                  </div>

                  {/* Nombre */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-800 truncate">{v.name}</p>
                    <p className="text-xs text-gray-400 line-clamp-1">{v.description}</p>
                  </div>

                  {/* Contador */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => decrement(v)}
                      disabled={qty === 0}
                      className="w-7 h-7 rounded-full border-2 border-gray-200 flex items-center justify-center
                        hover:border-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <FiMinus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-bold text-sm">{qty}</span>
                    <button
                      onClick={() => increment(v)}
                      disabled={remaining <= 0}
                      className="w-7 h-7 rounded-full border-2 border-gray-200 flex items-center justify-center
                        hover:border-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <FiPlus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-gray-400">Total del pack</p>
            <p className="font-heading font-bold text-xl text-primary">{formatPrice(packPrice)}</p>
          </div>
          <button
            onClick={handleConfirm}
            disabled={totalSelected < packSize}
            className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {totalSelected < packSize
              ? `Elegí ${remaining} más`
              : "Agregar al pedido →"}
          </button>
        </div>
      </div>
    </div>
  );
}
