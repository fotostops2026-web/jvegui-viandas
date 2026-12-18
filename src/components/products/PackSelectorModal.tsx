"use client";

import { Product, ProductSize } from "@/types";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/promos";
import Image from "next/image";
import { FiX, FiMinus, FiPlus } from "react-icons/fi";
import toast from "react-hot-toast";
import { detectPackSize, detectPackCategory, detectForcedSize, packPrice as getPackPrice } from "@/lib/packs";
import { VIANDA_SECTIONS, cartItemName } from "@/lib/menu";

// Una fila elegible del pack de viandas: un producto, o un producto + variante (ej: puré de papa)
type ViandaRow = { key: string; product: Product; option: string | null; label: string };

function viandaRows(products: Product[]): { section: string | null; title: string; rows: ViandaRow[] }[] {
  const rows: ViandaRow[] = products.flatMap((p) => {
    const opts = p.options?.length ? p.options : [null];
    return opts.map((o) => ({
      key: `${p.id}|${o ?? ""}`,
      product: p,
      option: o,
      label: o ? `${p.name} (${o})` : p.name,
    }));
  });
  const groups: { section: string | null; title: string; rows: ViandaRow[] }[] = VIANDA_SECTIONS.map((s) => ({
    section: s.key as string,
    title: s.title as string,
    rows: rows.filter((r) => r.product.section === s.key),
  }));
  const known = new Set<string>(VIANDA_SECTIONS.map((s) => s.key));
  groups.push({ section: null, title: "Otras viandas", rows: rows.filter((r) => !r.product.section || !known.has(r.product.section)) });
  return groups.filter((g) => g.rows.length > 0);
}

interface PackSelectorModalProps {
  pack: Product;
  onClose: () => void;
}

// Tamaños disponibles para tartas
const TARTA_SIZES: { key: ProductSize; label: string }[] = [
  { key: "chica", label: "Chica" },
  { key: "mediana", label: "Mediana" },
  { key: "grande", label: "Grande" },
];

// Selección para viandas: qty simple
type ViandaSelections = Record<string, number>; // fila (producto|variante) → qty

// Selección para tartas: por tamaño
type TartaSelections = Record<string, Partial<Record<ProductSize, number>>>; // productId → { chica?: n, grande?: n }

export default function PackSelectorModal({ pack, onClose }: PackSelectorModalProps) {
  const { addItem } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [viandaSelections, setViandaSelections] = useState<ViandaSelections>({});
  const [tartaSelections, setTartaSelections] = useState<TartaSelections>({});

  const packSize = detectPackSize(pack);
  const packCategory = detectPackCategory(pack);
  const forcedSize = packCategory === "Tartas" ? detectForcedSize(pack) : null;
  const packPrice = getPackPrice(pack);
  const groups = packCategory === "Viandas" ? viandaRows(products) : [];
  const allRows = groups.flatMap((g) => g.rows);

  // Totales
  const totalSelected =
    packCategory === "Viandas"
      ? Object.values(viandaSelections).reduce((s, q) => s + q, 0)
      : Object.values(tartaSelections).reduce(
          (s, sizes) => s + Object.values(sizes).reduce((a, b) => a + (b ?? 0), 0),
          0
        );
  const remaining = packSize - totalSelected;

  useEffect(() => {
    fetch(`/api/products?category=${packCategory}`)
      .then((r) => r.json())
      .then(setProducts)
      .catch(() => {});
  }, [packCategory]);

  // ── Viandas ──
  const incVianda = (id: string) => {
    if (remaining <= 0) return;
    setViandaSelections((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };
  const decVianda = (id: string) => {
    const cur = viandaSelections[id] ?? 0;
    if (cur <= 0) return;
    setViandaSelections((prev) => {
      const next = { ...prev };
      if (cur === 1) delete next[id];
      else next[id] = cur - 1;
      return next;
    });
  };

  // ── Tartas ──
  const incTarta = (id: string, size: ProductSize) => {
    if (remaining <= 0) return;
    setTartaSelections((prev) => ({
      ...prev,
      [id]: { ...prev[id], [size]: (prev[id]?.[size] ?? 0) + 1 },
    }));
  };
  const decTarta = (id: string, size: ProductSize) => {
    const cur = tartaSelections[id]?.[size] ?? 0;
    if (cur <= 0) return;
    setTartaSelections((prev) => {
      const sizes = { ...prev[id], [size]: cur - 1 };
      if (sizes[size] === 0) delete sizes[size];
      const next = { ...prev };
      if (Object.keys(sizes).length === 0) delete next[id];
      else next[id] = sizes;
      return next;
    });
  };

  // ── Confirmar ──
  const handleConfirm = () => {
    if (totalSelected < packSize) {
      toast.error(`Elegí ${remaining} ${packCategory === "Tartas" ? "tarta" : "vianda"}${remaining !== 1 ? "s" : ""} más`);
      return;
    }

    if (packCategory === "Viandas") {
      const selectedNames = Object.entries(viandaSelections)
        .map(([key, qty]) => {
          const r = allRows.find((x) => x.key === key);
          return r ? `${cartItemName(r.product.name, r.product.section, r.option)} x${qty}` : "";
        })
        .filter(Boolean)
        .join(", ");

      addItem({
        productId: pack.id,
        name: `${pack.name} (${selectedNames})`,
        size: "unico" as ProductSize,
        qty: 1,
        unitPrice: packPrice,
      });
    } else {
      // Tartas: un ítem por combinación producto+tamaño
      const parts: string[] = [];
      for (const [id, sizes] of Object.entries(tartaSelections)) {
        const p = products.find((x) => x.id === id);
        if (!p) continue;
        for (const [size, qty] of Object.entries(sizes) as [ProductSize, number][]) {
          if (!qty) continue;
          parts.push(`${p.name} ${size} x${qty}`);
        }
      }

      addItem({
        productId: pack.id,
        name: `${pack.name} (${parts.join(", ")})`,
        size: "unico" as ProductSize,
        qty: 1,
        unitPrice: packPrice,
      });
    }

    toast.success(`Pack agregado ✓`);
    onClose();
  };

  const itemLabel = packCategory === "Tartas" ? "tarta" : "vianda";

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
              Elegí {packSize} {itemLabel}s — {totalSelected}/{packSize} seleccionadas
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
              style={{ width: `${Math.min((totalSelected / packSize) * 100, 100)}%` }}
            />
          </div>
          {remaining > 0 ? (
            <p className="text-xs text-gray-400 mt-1">
              Faltan {remaining} {itemLabel}{remaining !== 1 ? "s" : ""}
            </p>
          ) : (
            <p className="text-xs text-green-600 font-semibold mt-1">
              ¡Listo! Ya elegiste todas tus {itemLabel}s
            </p>
          )}
        </div>

        {/* Lista de productos */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {products.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Cargando {itemLabel}s...</p>
          ) : packCategory === "Viandas" ? (
            // ── Vista viandas, agrupadas por línea ──
            groups.map((g) => (
              <div key={g.title} className="space-y-2">
                <p className="text-xs font-bold tracking-[0.15em] uppercase text-accent pt-2">{g.title}</p>
                {g.rows.map((r) => {
                  const qty = viandaSelections[r.key] ?? 0;
                  return (
                    <div key={r.key} className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${qty ? "border-primary/40 bg-secondary/10" : "border-gray-100 hover:border-secondary"}`}>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-gray-800">{r.label}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button onClick={() => decVianda(r.key)} disabled={qty === 0} aria-label={`Quitar ${r.label}`}
                          className="w-7 h-7 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
                          <FiMinus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-bold text-sm">{qty}</span>
                        <button onClick={() => incVianda(r.key)} disabled={remaining <= 0} aria-label={`Sumar ${r.label}`}
                          className="w-7 h-7 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
                          <FiPlus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))
          ) : (
            // ── Vista tartas con tamaños ──
            products.map((v) => {
              // Solo mostrar tamaños que el producto tiene precio
              const availableSizes = TARTA_SIZES.filter(
                (s) => (v.prices as Record<string, number>)[s.key] !== undefined
              );
              return (
                <div key={v.id} className="p-3 rounded-xl border border-gray-100 hover:border-secondary transition-colors">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-secondary/10 shrink-0">
                      {v.imageUrl ? (
                        <Image src={v.imageUrl} alt={v.name} fill className="object-contain p-1" />
                      ) : (
                        <div className="flex items-center justify-center h-full text-xl">🥧</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-gray-800">{v.name}</p>
                      <p className="text-xs text-gray-400 line-clamp-1">{v.description}</p>
                    </div>
                  </div>
                  {/* Selectores por tamaño */}
                  <div className="flex gap-3 flex-wrap">
                    {availableSizes.filter(s => !forcedSize || s.key === forcedSize).map(({ key, label }) => {
                      const qty = tartaSelections[v.id]?.[key] ?? 0;
                      return (
                        <div key={key} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                          {!forcedSize && <span className="text-xs font-semibold text-gray-600 w-12">{label}</span>}
                          <button onClick={() => decTarta(v.id, key)} disabled={qty === 0}
                            className="w-6 h-6 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
                            <FiMinus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center font-bold text-sm">{qty}</span>
                          <button onClick={() => incTarta(v.id, key)} disabled={remaining <= 0}
                            className="w-6 h-6 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
                            <FiPlus className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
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
              ? `Elegí ${remaining} ${itemLabel}${remaining !== 1 ? "s" : ""} más`
              : "Agregar al pedido →"}
          </button>
        </div>
      </div>
    </div>
  );
}
