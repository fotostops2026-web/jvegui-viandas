"use client";

import { useEffect, useRef, useState } from "react";
import { Product, ProductPrices } from "@/types";
import { formatPrice } from "@/lib/promos";
import Image from "next/image";
import { FiPlus, FiEdit2, FiEyeOff, FiEye, FiTrash2, FiMenu } from "react-icons/fi";
import toast from "react-hot-toast";
import ProductForm from "@/components/admin/ProductForm";
import { SECTION_KEYS } from "@/lib/menu";

// Grupo del listado: las viandas se separan por línea
function groupKey(p: Product): string {
  return p.category === "Viandas" && p.section ? `Viandas · ${p.section}` : p.category;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [reorderCat, setReorderCat] = useState<string | null>(null);
  const dragItem = useRef<string | null>(null);
  const dragOverItem = useRef<string | null>(null);

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true);
    const res = await fetch("/api/products/all");
    const data = await res.json();
    setProducts(data);
    setLoading(false);
  }

  const toggleAvailable = async (product: Product) => {
    await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: !product.available }),
    });
    toast.success(product.available ? "Producto archivado" : "Producto activado");
    fetchAll();
  };

  const deleteProduct = async (product: Product) => {
    if (!confirm(`¿Eliminar "${product.name}" permanentemente? Esta acción no se puede deshacer.`)) return;
    await fetch(`/api/products/${product.id}`, { method: "DELETE" });
    toast.success("Producto eliminado");
    fetchAll();
  };

  // Drag & drop handlers
  const handleDragStart = (id: string) => { dragItem.current = id; };
  const handleDragEnter = (id: string) => { dragOverItem.current = id; };

  const handleDragEnd = async (cat: string) => {
    if (!dragItem.current || !dragOverItem.current || dragItem.current === dragOverItem.current) return;

    const catItems = products
      .filter(p => groupKey(p) === cat && p.available)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    const fromIdx = catItems.findIndex(p => p.id === dragItem.current);
    const toIdx = catItems.findIndex(p => p.id === dragOverItem.current);
    if (fromIdx === -1 || toIdx === -1) return;

    // Reordenar array
    const reordered = [...catItems];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);

    // Actualizar sortOrder optimista en UI
    setProducts(prev => {
      const updated = [...prev];
      reordered.forEach((p, i) => {
        const idx = updated.findIndex(x => x.id === p.id);
        if (idx !== -1) updated[idx] = { ...updated[idx], sortOrder: i };
      });
      return updated;
    });

    // Guardar en DB
    await Promise.all(
      reordered.map((p, i) =>
        fetch(`/api/products/${p.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: i }),
        })
      )
    );

    dragItem.current = null;
    dragOverItem.current = null;
    toast.success("Orden guardado");
  };

  const handleSave = () => { setShowForm(false); setEditing(null); fetchAll(); };

  const mainPrice = (prices: ProductPrices) => {
    const vals = Object.values(prices).filter(Boolean) as number[];
    return vals.length ? formatPrice(Math.min(...vals)) : "-";
  };

  const CATEGORIES = ["Packs", ...SECTION_KEYS.map((k) => `Viandas · ${k}`), "Viandas", "Tartas", "Extras", "Otro"];

  const grouped = CATEGORIES.map(cat => ({
    cat,
    items: products
      .filter(p => groupKey(p) === cat)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
  })).filter(g => g.items.length > 0);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-800">Productos</h1>
          <p className="text-gray-500 text-sm">{products.length} productos en total</p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="btn-primary flex items-center gap-2 self-start">
          <FiPlus /> Nuevo producto
        </button>
      </div>

      {(showForm || editing) && (
        <div className="mb-6">
          <ProductForm initialData={editing} onSave={handleSave} onCancel={() => { setShowForm(false); setEditing(null); }} />
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">Cargando...</div>
      ) : (
        <div className="space-y-8">
          {grouped.map(({ cat, items }) => (
            <div key={cat}>
              {/* Encabezado */}
              <div className="flex items-center gap-3 mb-3">
                <h2 className="font-heading text-lg font-bold text-gray-700">{cat}</h2>
                <div className="flex-1 h-px bg-gray-200" />
                <button
                  onClick={() => setReorderCat(reorderCat === cat ? null : cat)}
                  className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                    reorderCat === cat
                      ? "bg-primary text-cream border-primary"
                      : "border-gray-300 text-gray-500 hover:border-primary hover:text-primary"
                  }`}
                >
                  {reorderCat === cat ? "✓ Listo" : "↕ Ordenar"}
                </button>
              </div>

              {/* Grid / lista draggable */}
              <div className={reorderCat === cat ? "flex flex-col gap-2" : "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"}>
                {items.map((product) => (
                  reorderCat === cat ? (
                    /* ── Modo ordenar: fila draggable ── */
                    <div
                      key={product.id}
                      draggable={product.available}
                      onDragStart={() => handleDragStart(product.id)}
                      onDragEnter={() => handleDragEnter(product.id)}
                      onDragEnd={() => handleDragEnd(cat)}
                      onDragOver={(e) => e.preventDefault()}
                      className={`flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm border-2 border-transparent
                        ${product.available ? "cursor-grab active:cursor-grabbing hover:border-primary/30" : "opacity-50"}`}
                    >
                      <FiMenu className="text-gray-400 shrink-0 w-5 h-5" />
                      {product.imageUrl && (
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-secondary/10 shrink-0">
                          <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
                        </div>
                      )}
                      <span className="flex-1 font-semibold text-sm text-gray-800">{product.name}{product.section && <span className="text-xs text-accent ml-2">{product.section}</span>}</span>
                      <span className="text-primary font-bold text-sm shrink-0">{mainPrice(product.prices as ProductPrices)}</span>
                    </div>
                  ) : (
                    /* ── Modo normal: tarjeta ── */
                    <div key={product.id} className={`bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col ${!product.available ? "opacity-60" : ""}`}>
                      <div className="relative h-36 bg-secondary/20">
                        {product.imageUrl ? (
                          <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
                        ) : (
                          <div className="flex items-center justify-center h-full text-4xl text-gray-200 font-bold select-none">
                            {product.name.charAt(0)}
                          </div>
                        )}
                        <span className="absolute top-2 left-2 badge bg-primary/80 text-cream text-xs">{product.category}</span>
                        {!product.available && (
                          <span className="absolute top-2 right-2 badge bg-red-500/80 text-white text-xs">Archivado</span>
                        )}
                      </div>
                      <div className="p-4 flex-1 flex flex-col gap-2">
                        <h3 className="font-semibold text-gray-800">{product.name}</h3>
                        {(product.section || (product.options?.length ?? 0) > 0) && (
                          <p className="text-xs text-accent font-semibold">
                            {[product.section, product.options?.length ? `${product.options.length} opciones` : null].filter(Boolean).join(" · ")}
                          </p>
                        )}
                        <p className="text-xs text-gray-500 line-clamp-2 flex-1">{product.description}</p>
                        <p className="text-primary font-bold text-sm">desde {mainPrice(product.prices as ProductPrices)}</p>
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => { setEditing(product); setShowForm(false); }}
                            className="flex-1 flex items-center justify-center gap-1.5 text-sm border border-gray-200 rounded-lg py-1.5 hover:bg-gray-50 transition-colors">
                            <FiEdit2 className="w-3.5 h-3.5" /> Editar
                          </button>
                          <button onClick={() => toggleAvailable(product)}
                            className="flex-1 flex items-center justify-center gap-1.5 text-sm border border-gray-200 rounded-lg py-1.5 hover:bg-gray-50 transition-colors">
                            {product.available
                              ? <><FiEyeOff className="w-3.5 h-3.5" /> Archivar</>
                              : <><FiEye className="w-3.5 h-3.5" /> Activar</>}
                          </button>
                          {!product.available && (
                            <button onClick={() => deleteProduct(product)}
                              className="flex items-center justify-center gap-1.5 text-sm border border-red-200 text-red-500 rounded-lg px-3 py-1.5 hover:bg-red-50 transition-colors"
                              title="Eliminar permanentemente">
                              <FiTrash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
