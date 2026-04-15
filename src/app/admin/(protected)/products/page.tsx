"use client";

import { useEffect, useState } from "react";
import { Product, ProductPrices } from "@/types";
import { formatPrice } from "@/lib/promos";
import Image from "next/image";
import { FiPlus, FiEdit2, FiEyeOff, FiEye, FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";
import ProductForm from "@/components/admin/ProductForm";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    // Admin ve todos (incluso no disponibles)
    const res = await fetch("/api/products?category=Todos&available=all");
    const data = await res.json();
    setProducts(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, []);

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

  const handleSave = () => {
    setShowForm(false);
    setEditing(null);
    fetchAll();
  };

  const mainPrice = (prices: ProductPrices) => {
    const vals = Object.values(prices).filter(Boolean) as number[];
    return vals.length ? formatPrice(Math.min(...vals)) : "-";
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-800">Productos</h1>
          <p className="text-gray-500 text-sm">{products.length} productos en total</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="btn-primary flex items-center gap-2"
        >
          <FiPlus /> Nuevo producto
        </button>
      </div>

      {(showForm || editing) && (
        <div className="mb-6">
          <ProductForm
            initialData={editing}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditing(null); }}
          />
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">Cargando...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className={`bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col
                ${!product.available ? "opacity-60" : ""}`}
            >
              <div className="relative h-36 bg-secondary/20">
                {product.imageUrl ? (
                  <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-4xl">🥗</div>
                )}
                <span className="absolute top-2 left-2 badge bg-primary/80 text-cream text-xs">
                  {product.category}
                </span>
                {!product.available && (
                  <span className="absolute top-2 right-2 badge bg-red-500/80 text-white text-xs">
                    Archivado
                  </span>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col gap-2">
                <h3 className="font-semibold text-gray-800">{product.name}</h3>
                <p className="text-xs text-gray-500 line-clamp-2 flex-1">{product.description}</p>
                <p className="text-primary font-bold text-sm">desde {mainPrice(product.prices as ProductPrices)}</p>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => { setEditing(product); setShowForm(false); }}
                    className="flex-1 flex items-center justify-center gap-1.5 text-sm border border-gray-200 rounded-lg py-1.5 hover:bg-gray-50 transition-colors"
                  >
                    <FiEdit2 className="w-3.5 h-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => toggleAvailable(product)}
                    className="flex-1 flex items-center justify-center gap-1.5 text-sm border border-gray-200 rounded-lg py-1.5 hover:bg-gray-50 transition-colors"
                  >
                    {product.available
                      ? <><FiEyeOff className="w-3.5 h-3.5" /> Archivar</>
                      : <><FiEye className="w-3.5 h-3.5" /> Activar</>
                    }
                  </button>
                  {!product.available && (
                    <button
                      onClick={() => deleteProduct(product)}
                      className="flex items-center justify-center gap-1.5 text-sm border border-red-200 text-red-500 rounded-lg px-3 py-1.5 hover:bg-red-50 transition-colors"
                      title="Eliminar permanentemente"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
