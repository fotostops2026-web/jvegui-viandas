"use client";

import { Product } from "@/types";
import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import CategoryFilter from "./CategoryFilter";

export default function ProductGrid() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState("Todos");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?category=${encodeURIComponent(category)}`)
      .then((r) => r.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [category]);

  return (
    <section id="catalogo" className="py-16 px-4 max-w-6xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="font-heading text-3xl md:text-4xl font-bold text-primary mb-3">
          Nuestro menú
        </h2>
        <p className="text-gray-500 max-w-lg mx-auto">
          Elegí tu tamaño y personalizá tu pedido.
        </p>
      </div>

      <div className="mb-8">
        <CategoryFilter selected={category} onChange={setCategory} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="card h-72 animate-pulse bg-white" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <p className="text-center text-gray-400 py-12">No hay productos en esta categoría</p>
      ) : (
        <div className={
          products.some(p => p.imageUrl)
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            : "flex flex-col gap-2 max-w-2xl mx-auto"
        }>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
