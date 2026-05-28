"use client";

import { Product, ProductSize } from "@/types";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/promos";
import Image from "next/image";
import { useState } from "react";
import { FiShoppingCart, FiCheck } from "react-icons/fi";
import toast from "react-hot-toast";
import PackSelectorModal from "./PackSelectorModal";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem, openCart } = useCart();
  const sizes = Object.entries(product.prices) as [ProductSize, number][];
  const [selectedSize, setSelectedSize] = useState<ProductSize>(sizes[0]?.[0]);
  const [added, setAdded] = useState(false);
  const [showPackModal, setShowPackModal] = useState(false);

  const isPack = product.category === "Packs" || product.category === "Combos";
  const selectedPrice = product.prices[selectedSize] ?? 0;

  const handleAdd = () => {
    if (isPack) { setShowPackModal(true); return; }
    addItem({ productId: product.id, name: product.name, size: selectedSize, qty: 1, unitPrice: selectedPrice });
    setAdded(true);
    toast.success(`${product.name} agregado al pedido`);
    setTimeout(() => setAdded(false), 1500);
    openCart();
  };

  /* ── Con imagen: tarjeta completa ── */
  if (product.imageUrl) {
    return (
      <>
        <article className="card flex flex-col overflow-hidden group">
          <div className="relative h-60 bg-secondary/10 overflow-hidden">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-contain p-2 group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
            <span className="absolute top-2 left-2 badge bg-primary/90 text-cream">{product.category}</span>
            {isPack && (
              <span className="absolute top-2 right-2 badge bg-accent text-white">Personalizable</span>
            )}
          </div>

          <div className="flex flex-col flex-1 p-4 gap-3">
            <div>
              <h3 className="font-heading text-lg font-bold text-primary leading-tight">{product.name}</h3>
              {product.description && (
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{product.description}</p>
              )}
            </div>

            {!isPack && sizes.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {sizes.map(([size, price]) => (
                  <button key={size} onClick={() => setSelectedSize(size)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border-2 transition-all
                      ${selectedSize === size ? "border-primary bg-primary text-cream" : "border-gray-200 hover:border-primary/50 text-gray-600"}`}>
                    {size.charAt(0).toUpperCase() + size.slice(1)} — {formatPrice(price)}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between mt-auto pt-2">
              <span className="font-heading text-xl font-bold text-primary">{formatPrice(selectedPrice)}</span>
              <button onClick={handleAdd}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200
                  ${added ? "bg-green-600 text-white" : "bg-primary text-cream hover:bg-primary-light"}`}>
                {added ? <FiCheck className="w-4 h-4" /> : <FiShoppingCart className="w-4 h-4" />}
                {added ? "Agregado" : isPack ? "Armar pack" : "Agregar"}
              </button>
            </div>
          </div>
        </article>

        {showPackModal && <PackSelectorModal pack={product} onClose={() => setShowPackModal(false)} />}
      </>
    );
  }

  /* ── Sin imagen: fila de lista ── */
  return (
    <>
      <article className="card px-4 py-3 flex items-center gap-4">
        {/* Nombre y descripción */}
        <div className="flex-1 min-w-0">
          <h3 className="font-heading font-bold text-primary leading-tight">{product.name}</h3>
          {product.description && (
            <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{product.description}</p>
          )}
          {/* Selector de tamaño inline */}
          {!isPack && sizes.length > 1 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {sizes.map(([size, price]) => (
                <button key={size} onClick={() => setSelectedSize(size)}
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border-2 transition-all
                    ${selectedSize === size ? "border-primary bg-primary text-cream" : "border-gray-200 hover:border-primary/50 text-gray-600"}`}>
                  {size.charAt(0).toUpperCase() + size.slice(1)} — {formatPrice(price)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Precio */}
        <span className="font-heading font-bold text-primary text-lg whitespace-nowrap shrink-0">
          {sizes.length === 1 ? formatPrice(selectedPrice) : ""}
        </span>

        {/* Botón */}
        <button onClick={handleAdd}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 shrink-0
            ${added ? "bg-green-600 text-white" : "bg-primary text-cream hover:bg-primary-light"}`}>
          {added ? <FiCheck className="w-4 h-4" /> : <FiShoppingCart className="w-4 h-4" />}
          {added ? "✓" : isPack ? "Armar" : "Agregar"}
        </button>
      </article>

      {showPackModal && <PackSelectorModal pack={product} onClose={() => setShowPackModal(false)} />}
    </>
  );
}
