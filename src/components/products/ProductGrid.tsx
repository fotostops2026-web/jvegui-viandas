"use client";

import { Product } from "@/types";
import { useEffect, useMemo, useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import ProductCard from "./ProductCard";
import PromoBoard, { bestViandaPerUnit } from "./PromoBoard";
import { VIANDA_SECTIONS, SECTION_KEYS } from "@/lib/menu";
import { formatPrice } from "@/lib/promos";

type Group = {
  id: string;
  tab: string;
  title: string;
  subtitle?: string;
  kind: "promos" | "products";
  items: Product[];
  viandas?: boolean;
};

const HEADER_OFFSET = 132; // header (64px) + barra de categorías

function scrollToGroup(id: string) {
  const el = document.getElementById(`cat-${id}`);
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

  const packs = useMemo(() => products.filter((p) => p.category === "Packs"), [products]);
  const viandaPromo = useMemo(() => bestViandaPerUnit(packs, products), [packs, products]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (p: Product) =>
      !q || `${p.name} ${p.description} ${(p.options ?? []).join(" ")}`.toLowerCase().includes(q);
    const viandas = products.filter((p) => p.category === "Viandas");

    const list: Group[] = [
      { id: "promos", tab: "Promos", title: "Promos", subtitle: "Llevando más, pagás menos por unidad", kind: "promos", items: q ? [] : packs },
      ...VIANDA_SECTIONS.map((s) => ({
        id: s.key.toLowerCase().replace(/\s+/g, "-").normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
        tab: s.key,
        title: s.title,
        subtitle: s.subtitle,
        kind: "products" as const,
        items: viandas.filter((p) => p.section === s.key && match(p)),
        viandas: true,
      })),
      {
        id: "otras-viandas",
        tab: "Viandas",
        title: "Viandas",
        kind: "products",
        items: viandas.filter((p) => (!p.section || !SECTION_KEYS.includes(p.section)) && match(p)),
        viandas: true,
      },
      { id: "tartas", tab: "Tartas", title: "Tartas", subtitle: "En tamaño chica o mediana", kind: "products", items: products.filter((p) => p.category === "Tartas" && match(p)) },
      { id: "extras", tab: "Extras", title: "Extras", subtitle: "Para sumar a tu pedido", kind: "products", items: products.filter((p) => p.category === "Extras" && match(p)) },
    ];
    return list.filter((g) => g.items.length > 0);
  }, [products, packs, query]);

  // Resaltar la sección visible al hacer scroll
  useEffect(() => {
    const handleScroll = () => {
      for (const g of [...groups].reverse()) {
        const el = document.getElementById(`cat-${g.id}`);
        if (el && el.getBoundingClientRect().top <= HEADER_OFFSET + 40) {
          setActive(g.id);
          return;
        }
      }
      setActive(groups[0]?.id ?? "");
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [groups]);

  return (
    <section id="catalogo" className="pt-16 pb-8">
      <div className="max-w-6xl mx-auto px-4 text-center mb-8">
        <p className="text-xs font-bold tracking-[0.2em] uppercase text-accent">Menú de la semana</p>
        <h2 className="font-heading text-3xl md:text-5xl font-bold text-primary mt-2">Nuestro menú</h2>
        <p className="text-gray-500 mt-3">Tres líneas de viandas según tu objetivo, tartas y promos para armar tu semana.</p>
      </div>

      {/* Barra fija: secciones + buscador */}
      <div className="sticky top-16 z-30 bg-cream/90 backdrop-blur border-y border-secondary/30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="flex gap-1 overflow-x-auto no-scrollbar rounded-full bg-white p-1 shadow-sm max-w-full self-start">
            {groups.map((g) => (
              <button
                key={g.id}
                onClick={() => scrollToGroup(g.id)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-semibold transition-all
                  ${active === g.id ? "bg-primary text-cream shadow" : "text-gray-600 hover:text-primary"}`}
              >
                {g.tab}
              </button>
            ))}
          </div>
          <label className="relative lg:ml-auto lg:w-72">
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
        ) : groups.length === 0 ? (
          <p className="text-center text-gray-400 py-16">
            {query ? `No encontramos nada con "${query}"` : "No hay productos disponibles"}
          </p>
        ) : (
          <div className="space-y-16">
            {groups.map((g) => (
              <div key={g.id} id={`cat-${g.id}`}>
                <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 mb-5 border-b border-secondary/40 pb-3">
                  <div>
                    <h3 className="font-heading text-2xl md:text-3xl font-bold text-primary">{g.title}</h3>
                    {g.subtitle && <p className="text-sm text-gray-500 mt-1">{g.subtitle}</p>}
                  </div>
                  {g.viandas && viandaPromo ? (
                    <button
                      onClick={() => scrollToGroup("promos")}
                      className="text-xs font-semibold rounded-full bg-secondary/25 text-primary px-3 py-1.5 hover:bg-secondary/40 transition-colors"
                    >
                      En promo desde {formatPrice(viandaPromo)} c/u →
                    </button>
                  ) : g.kind === "products" ? (
                    <span className="text-xs font-semibold text-gray-400">{g.items.length} opciones</span>
                  ) : null}
                </div>

                {g.kind === "promos" ? (
                  <PromoBoard packs={g.items} products={products} />
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {g.items.map((product) => <ProductCard key={product.id} product={product} />)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
