"use client";

import { Product } from "@/types";
import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";

const CATEGORIES = ["Viandas", "Tartas", "Packs", "Extras"];

export default function ProductGrid() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Agrupa los productos por categoría
  const grouped = CATEGORIES.map((cat) => ({
    category: cat,
    items: products.filter((p) => p.category === cat),
  })).filter((g) => g.items.length > 0);

  return (
    <section id="catalogo" className="py-16 px-4 max-w-4xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="font-heading text-3xl md:text-4xl font-bold text-primary mb-3">
          Nuestro menú
        </h2>
        <p className="text-gray-500 max-w-lg mx-auto">
          Elegí tu tamaño y personalizá tu pedido.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="card h-14 animate-pulse bg-white" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <p className="text-center text-gray-400 py-12">No hay productos disponibles</p>
      ) : (
        <div className="space-y-10">
          {grouped.map(({ category, items }) => {
            const hasImages = items.some((p) => p.imageUrl);
            return (
              <div key={category}>
                {/* Título de categoría */}
                <div className="flex items-center gap-3 mb-4">
                  <h3 className="font-heading text-xl font-bold text-primary">{category}</h3>
                  <div className="flex-1 h-px bg-secondary/50" />
                </div>

                {/* Lista o grilla según si hay imágenes */}
                <div className={
                  hasImages
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                    : "flex flex-col gap-2"
                }>
                  {items.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
