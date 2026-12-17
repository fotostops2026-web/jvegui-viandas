"use client";

import { Product } from "@/types";
import { useEffect, useMemo, useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import ProductCard from "./ProductCard";

const CATEGORIES = ["Packs", "Tartas", "Viandas", "Extras"];

const CATEGORY_INFO: Record<string, string> = {
  Packs: "Armá tu semana y ahorrá",
  Tartas: "En tamaño chico o grande",
  Viandas: "Platos completos, listos para calentar",
  Extras: "Para sumar a tu pedido",
};

const HEADER_OFFSET = 132; // header (64px) + barra de categorías

function scrollToCategory(cat: string) {
  const el = document.getElementById(`cat-${cat.toLowerCase()}`);
  if (el) {
    const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    window.scrollTo({ top, behavior: "smooth" });
  }
}

export default function ProductGrid() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<string>("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => { setProducts(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.map((cat) => ({
      category: cat,
      items: products.filter(
        (p) => p.category === cat && (!q || `${p.name} ${p.description}`.toLowerCase().includes(q))
      ),
    })).filter((g) => g.items.length > 0);
  }, [products, query]);

  // Resaltar la categoría visible al hacer scroll
  useEffect(() => {
    const handleScroll = () => {
      for (const { category } of [...grouped].reverse()) {
        const el = document.getElementById(`cat-${category.toLowerCase()}`);
        if (el && el.getBoundingClientRect().top <= HEADER_OFFSET + 40) {
          setActive(category);
          return;
        }
      }
      setActive(grouped[0]?.category ?? "");
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [grouped]);

  return (
    <section id="catalogo" className="pt-16 pb-8">
      <div className="max-w-6xl mx-auto px-4 text-center mb-8">
        <p className="text-xs font-bold tracking-[0.2em] uppercase text-accent">Menú de la semana</p>
        <h2 className="font-heading text-3xl md:text-5xl font-bold text-primary mt-2">Nuestro menú</h2>
        <p className="text-gray-500 mt-3">Elegí tamaño y cantidad. Los packs los armás a tu gusto.</p>
      </div>

      {/* Barra fija: categorías + buscador */}
      <div className="sticky top-16 z-30 bg-cream/90 backdrop-blur border-y border-secondary/30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row gap-3 sm:items-center">
          <div className="flex gap-1 overflow-x-auto no-scrollbar rounded-full bg-white p-1 shadow-sm self-start">
            {grouped.map(({ category, items }) => (
              <button
                key={category}
                onClick={() => scrollToCategory(category)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-semibold transition-all
                  ${active === category ? "bg-primary text-cream shadow" : "text-gray-600 hover:text-primary"}`}
              >
                {category}
                <span className={`ml-1.5 text-xs ${active === category ? "text-secondary" : "text-gray-400"}`}>
                  {items.length}
                </span>
              </button>
            ))}
          </div>
          <label className="relative sm:ml-auto sm:w-72">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar en el menú"
              className="w-full rounded-full bg-white border border-transparent shadow-sm pl-10 pr-9 py-2.5 text-sm focus:outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/20"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Borrar búsqueda" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary">
                <FiX />
              </button>
            )}
          </label>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-10">
        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => <div key={n} className="h-28 rounded-2xl bg-white animate-pulse" />)}
          </div>
        ) : grouped.length === 0 ? (
          <p className="text-center text-gray-400 py-16">
            {query ? `No encontramos nada con "${query}"` : "No hay productos disponibles"}
          </p>
        ) : (
          <div className="space-y-14">
            {grouped.map(({ category, items }) => (
              <div key={category} id={`cat-${category.toLowerCase()}`}>
                <div className="flex items-end justify-between gap-4 mb-5 border-b border-secondary/40 pb-3">
                  <div>
                    <h3 className="font-heading text-2xl md:text-3xl font-bold text-primary">{category}</h3>
                    {CATEGORY_INFO[category] && <p className="text-sm text-gray-500 mt-1">{CATEGORY_INFO[category]}</p>}
                  </div>
                  <span className="text-xs font-semibold text-gray-400 shrink-0">{items.length} opciones</span>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  {items.map((product) => <ProductCard key={product.id} product={product} />)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
