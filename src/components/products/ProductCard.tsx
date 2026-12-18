"use client";

import { Product, ProductSize } from "@/types";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/promos";
import Image from "next/image";
import { useState } from "react";
import { FiPlus, FiCheck } from "react-icons/fi";
import toast from "react-hot-toast";
import PackSelectorModal from "./PackSelectorModal";
import { cartItemName } from "@/lib/menu";

const SIZE_LABEL: Record<string, string> = { chica: "Chica", mediana: "Mediana", grande: "Grande", unico: "Única" };

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const sizes = Object.entries(product.prices) as [ProductSize, number][];
  const [selectedSize, setSelectedSize] = useState<ProductSize>(sizes[0]?.[0]);
  const [added, setAdded] = useState(false);
  const [showPackModal, setShowPackModal] = useState(false);
  const options = product.options ?? [];
  const [option, setOption] = useState<string | null>(options[0] ?? null);

  const isPack = product.category === "Packs" || product.category === "Combos";
  const selectedPrice = product.prices[selectedSize] ?? 0;

  const handleAdd = () => {
    if (isPack) { setShowPackModal(true); return; }
    const name = cartItemName(product.name, product.section, option);
    addItem({ productId: product.id, name, size: selectedSize, qty: 1, unitPrice: selectedPrice });
    setAdded(true);
    toast.success(`${name} agregado`);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <>
      <article className="group flex gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/[0.03] hover:shadow-md hover:ring-primary/20 transition-all">
        {product.imageUrl && (
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 overflow-hidden rounded-xl bg-secondary/10">
            <Image src={product.imageUrl} alt={product.name} fill sizes="112px" className="object-cover group-hover:scale-105 transition-transform duration-500" />
          </div>
        )}

        <div className="flex-1 min-w-0 flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <h4 className="font-heading text-lg font-bold text-gray-900 leading-snug">{product.name}</h4>
            {isPack && <span className="badge bg-accent/10 text-accent shrink-0">A elección</span>}
          </div>
          {product.description && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{product.description}</p>}

          {options.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {options.map((o) => (
                <button
                  key={o}
                  onClick={() => setOption(o)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all
                    ${option === o ? "border-primary bg-primary text-cream" : "border-gray-200 text-gray-600 hover:border-primary/50"}`}
                >
                  {o}
                </button>
              ))}
            </div>
          )}

          <div className="mt-auto pt-3 flex items-end justify-between gap-3">
            <div>
              {!isPack && sizes.length > 1 ? (
                <div className="inline-flex rounded-full bg-cream p-0.5">
                  {sizes.map(([size]) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-all
                        ${selectedSize === size ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-primary"}`}
                    >
                      {SIZE_LABEL[size] ?? size}
                    </button>
                  ))}
                </div>
              ) : null}
              <p className="font-heading text-xl font-bold text-primary mt-1.5">{formatPrice(selectedPrice)}</p>
            </div>

            <button
              onClick={handleAdd}
              aria-label={isPack ? `Armar ${product.name}` : `Agregar ${product.name}`}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold transition-all shrink-0
                ${added ? "bg-green-600 text-white" : "bg-primary text-cream hover:bg-primary-light"}`}
            >
              {added ? <FiCheck className="w-4 h-4" /> : <FiPlus className="w-4 h-4" />}
              {added ? "Listo" : isPack ? "Armar" : "Agregar"}
            </button>
          </div>
        </div>
      </article>

      {showPackModal && <PackSelectorModal pack={product} onClose={() => setShowPackModal(false)} />}
    </>
  );
}
