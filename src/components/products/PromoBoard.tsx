"use client";

import { Product, ProductSize } from "@/types";
import { formatPrice } from "@/lib/promos";
import { detectPackSize, packGroup, packPrice } from "@/lib/packs";
import { useState } from "react";
import { FiPlus } from "react-icons/fi";
import PackSelectorModal from "./PackSelectorModal";

type PromoRow = { pack: Product; qty: number; total: number; perUnit: number; savings: number | null };
type PromoGroup = { key: string; unitPrice: number | null; rows: PromoRow[] };

// Precio de referencia por unidad: el más bajo de esa categoría / tamaño
function unitReference(products: Product[], category: "Tartas" | "Viandas", size: ProductSize | null): number | null {
  const prices = products
    .filter((p) => p.category === category)
    .map((p) => {
      const pr = p.prices as Record<string, number>;
      return size ? pr[size] : pr.unico ?? Math.min(...Object.values(pr));
    })
    .filter((v): v is number => typeof v === "number" && v > 0);
  return prices.length ? Math.min(...prices) : null;
}

export function buildPromoGroups(packs: Product[], products: Product[]): PromoGroup[] {
  const groups = new Map<string, PromoGroup>();
  for (const pack of packs) {
    const g = packGroup(pack);
    const unitPrice = unitReference(products, g.category, g.size);
    const qty = detectPackSize(pack);
    const total = packPrice(pack);
    const row: PromoRow = {
      pack,
      qty,
      total,
      perUnit: Math.round(total / qty),
      savings: unitPrice ? unitPrice * qty - total : null,
    };
    if (!groups.has(g.key)) groups.set(g.key, { key: g.key, unitPrice, rows: [] });
    groups.get(g.key)!.rows.push(row);
  }
  for (const g of groups.values()) g.rows.sort((a, b) => a.qty - b.qty);
  return [...groups.values()];
}

// Precio por unidad más bajo que se consigue con las promos de viandas
export function bestViandaPerUnit(packs: Product[], products: Product[]): number | null {
  const g = buildPromoGroups(packs, products).find((x) => x.key === "Viandas");
  return g?.rows.length ? Math.min(...g.rows.map((r) => r.perUnit)) : null;
}

export default function PromoBoard({ packs, products }: { packs: Product[]; products: Product[] }) {
  const [open, setOpen] = useState<Product | null>(null);
  const groups = buildPromoGroups(packs, products);

  return (
    <>
      <div className="grid gap-5 md:grid-cols-3">
        {groups.map((g) => (
          <div key={g.key} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/[0.03] flex flex-col">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-gray-700 pb-3 border-b-2 border-gray-800">
              Promo {g.key.toLowerCase()}
            </p>

            {g.unitPrice && (
              <div className="flex items-baseline gap-2 pt-4 text-gray-400">
                <span className="font-heading text-2xl font-bold">1<span className="text-sm">×</span></span>
                <span className="flex-1 border-b border-dotted border-gray-300 translate-y-[-4px]" />
                <span className="font-heading text-lg font-bold">{formatPrice(g.unitPrice)}</span>
              </div>
            )}

            <div className="flex-1">
              {g.rows.map((r) => (
                <button
                  key={r.pack.id}
                  onClick={() => setOpen(r.pack)}
                  className="group w-[calc(100%+1.5rem)] text-left rounded-2xl px-3 py-3 -mx-3 mt-2 hover:bg-secondary/15 transition-colors"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="font-heading text-3xl font-bold text-gray-900">
                      {r.qty}<span className="text-base text-gray-400">×</span>
                    </span>
                    <span className="flex-1 border-b border-dotted border-gray-300 translate-y-[-6px]" />
                    <span className="font-heading text-2xl font-bold text-gray-900">{formatPrice(r.total)}</span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                      <FiPlus /> Armar pack
                    </span>
                    <span className="text-right">
                      <span className="block text-sm font-bold text-green-700">{formatPrice(r.perUnit)} c/u</span>
                      {r.savings && r.savings > 0 ? (
                        <span className="block text-xs text-gray-400">Ahorrás {formatPrice(r.savings)}</span>
                      ) : null}
                    </span>
                  </div>
                </button>
              ))}
            </div>

          </div>
        ))}
      </div>

      {open && <PackSelectorModal pack={open} onClose={() => setOpen(null)} />}
    </>
  );
}
