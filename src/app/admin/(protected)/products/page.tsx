"use client";

import { useEffect, useState } from "react";
import { Product, ProductPrices } from "@/types";
import { formatPrice } from "@/lib/promos";
import Image from "next/image";
import { FiPlus, FiEdit2, FiEyeOff, FiEye, FiTrash2, FiChevronUp, FiChevronDown } from "react-icons/fi";
import toast from "react-hot-toast";
import ProductForm from "@/components/admin/ProductForm";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [reorderCat, setReorderCat] = useState<string | null>(null);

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

  const moveProduct = async (product: Product, direction: "up" | "down") => {
    // Productos de la misma categoría, ordenados por sortOrder
    const catProducts = products
      .filter(p => p.category === product.category && p.available)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    const idx = catProducts.findIndex(p => p.id === product.id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= catProducts.length) return;

    const other = catProducts[swapIdx];
    const myOrder = product.sortOrder ?? idx;
    const otherOrder = other.sortOrder ?? swapIdx;

    await Promise.all([
      fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: otherOrder }),
      }),
      fetch(`/api/products/${other.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: myOrder }),
      }),
    ]);
    fetchAll();
  };

  const handleSave = () => { setShowForm(false); setEditing(null); fetchAll(); };

  const mainPrice = (prices: ProductPrices) => {
    const vals = Object.values(prices).filter(Boolean) as number[];
    return vals.length ? formatPrice(Math.min(...vals)) : "-";
  };

  const CATEGORIES = ["Packs", "Tartas", "Viandas", "Extras", "Otro"];

  const grouped = CATEGORIES.map(cat => ({
    cat,
    items: products
      .filter(p => p.category === cat)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
  })).filter(g => g.items.length > 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-800">Productos</h1>
          <p className="text-gray-500 text-sm">{products.length} productos en total</p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="btn-primary flex items-center gap-2">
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
              {/* Encabezado de categoría */}
              <div className="flex items-center gap-3 mb-3">
                <h2 className="font-heading text-lg font-bold text-gray-700">{cat}</h2>
                <div className="flex-1 h-px bg-gray-200" />
                <button
                  onClick={() => setReorderCat(reorderCat === cat ? null : cat)}
                  className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                    reorderCat === cat ? "bg-primary text-cream border-primary" : "border-gray-300 text-gray-500 hover:border-primary hover:text-primary"
                  }`}
                >
                  {reorderCat === cat ? "✓ Listo" : "↕ Ordenar"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {items.map((product, idx) => (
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
                      <p className="text-xs text-gray-500 line-clamp-2 flex-1">{product.description}</p>
                      <p className="text-primary font-bold text-sm">desde {mainPrice(product.prices as ProductPrices)}</p>

                      <div className="flex gap-2 mt-2">
                        {/* Botones de orden (solo en modo reordenar) */}
                        {reorderCat === cat && product.available && (
                          <div className="flex flex-col gap-1">
                            <button onClick={() => moveProduct(product, "up")} disabled={idx === 0}
                              className="w-7 h-7 rounded border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-30 transition-colors">
                              <FiChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => moveProduct(product, "down")} disabled={idx === items.filter(p => p.available).length - 1}
                              className="w-7 h-7 rounded border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-30 transition-colors">
                              <FiChevronDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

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
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
