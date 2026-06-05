"use client";

import { Product } from "@/types";
import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";

const CATEGORIES = ["Packs", "Tartas", "Viandas", "Extras"];

const CATEGORY_EMOJI: Record<string, string> = {
  Packs: "🎁",
  Tartas: "🥧",
  Viandas: "🥗",
  Extras: "✨",
};

function scrollToCategory(cat: string) {
  const el = document.getElementById(`cat-${cat.toLowerCase()}`);
  if (el) {
    const offset = 80; // altura del header sticky
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: "smooth" });
  }
}

export default function ProductGrid() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => { setProducts(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Resaltar categoría activa al hacer scroll
  useEffect(() => {
    const handleScroll = () => {
      for (const cat of [...CATEGORIES].reverse()) {
        const el = document.getElementById(`cat-${cat.toLowerCase()}`);
        if (el && el.getBoundingClientRect().top <= 120) {
          setActive(cat);
          return;
        }
      }
      setActive("");
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const grouped = CATEGORIES.map((cat) => ({
    category: cat,
    items: products.filter((p) => p.category === cat),
  })).filter((g) => g.items.length > 0);

  const availableCats = grouped.map((g) => g.category);

  return (
    <section id="catalogo" className="py-16 px-4 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="font-heading text-3xl md:text-4xl font-bold text-primary mb-3">
          Nuestro menú
        </h2>
        <p className="text-gray-500 max-w-lg mx-auto">
          Elegí tu tamaño y personalizá tu pedido.
        </p>
      </div>

      {/* Botones de navegación por categoría */}
      {!loading && availableCats.length > 0 && (
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          {availableCats.map((cat) => (
            <button
              key={cat}
              onClick={() => scrollToCategory(cat)}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold border-2 transition-all duration-200
                ${active === cat
                  ? "bg-primary text-cream border-primary shadow-md"
                  : "bg-white border-secondary text-gray-600 hover:border-primary hover:text-primary"
                }`}
            >
              <span>{CATEGORY_EMOJI[cat] ?? "•"}</span>
              {cat}
            </button>
          ))}
        </div>
      )}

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
              <div key={category} id={`cat-${category.toLowerCase()}`}>
                {/* Título de categoría */}
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xl">{CATEGORY_EMOJI[category] ?? ""}</span>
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
