"use client";

import { Product, ProductPrices } from "@/types";
import { useState, useRef } from "react";
import toast from "react-hot-toast";
import Image from "next/image";
import { FiUpload } from "react-icons/fi";
import { SECTION_KEYS } from "@/lib/menu";

const CATEGORIES = ["Tartas", "Viandas", "Packs", "Extras", "Otro"];

interface ProductFormProps {
  initialData: Product | null;
  onSave: () => void;
  onCancel: () => void;
}

export default function ProductForm({ initialData, onSave, onCancel }: ProductFormProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [category, setCategory] = useState(initialData?.category ?? "Tartas");
  const [prices, setPrices] = useState<ProductPrices>(
    (initialData?.prices as ProductPrices) ?? { chica: undefined, mediana: undefined, grande: undefined }
  );
  const [section, setSection] = useState(initialData?.section ?? "");
  const [optionsText, setOptionsText] = useState((initialData?.options ?? []).join(", "));
  const [available, setAvailable] = useState(initialData?.available ?? true);
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      try {
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ base64 }),
        });
        const data = await res.json();
        setImageUrl(data.url);
        toast.success("Imagen subida");
      } catch {
        toast.error("Error al subir la imagen");
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Completá el nombre");

    const cleanPrices: ProductPrices = {};
    if (prices.chica) cleanPrices.chica = Number(prices.chica);
    if (prices.mediana) cleanPrices.mediana = Number(prices.mediana);
    if (prices.grande) cleanPrices.grande = Number(prices.grande);
    if (prices.unico) cleanPrices.unico = Number(prices.unico);

    if (Object.keys(cleanPrices).length === 0) {
      return toast.error("Ingresá al menos un precio");
    }

    setSaving(true);
    const method = initialData ? "PATCH" : "POST";
    const url = initialData ? `/api/products/${initialData.id}` : "/api/products";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          category,
          section: category === "Viandas" && section ? section : null,
          options: optionsText.split(",").map((o) => o.trim()).filter(Boolean),
          prices: cleanPrices,
          imageUrl: imageUrl || null,
          available,
        }),
      });

      if (!res.ok) throw new Error();
      toast.success(initialData ? "Producto actualizado" : "Producto creado");
      onSave();
    } catch {
      toast.error("Error al guardar el producto");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
      <h2 className="font-heading text-xl font-bold text-gray-800">
        {initialData ? "Editar producto" : "Nuevo producto"}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">Nombre *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input-field" placeholder="Tarta de Verduras" required />
        </div>
        <div>
          <label className="label">Categoría</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {category === "Viandas" && (
        <div>
          <label className="label">Línea</label>
          <select value={section} onChange={(e) => setSection(e.target.value)} className="input-field">
            <option value="">Sin línea</option>
            {SECTION_KEYS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      )}

      <div>
        <label className="label">Opciones para elegir (opcional, separadas por coma)</label>
        <input
          value={optionsText}
          onChange={(e) => setOptionsText(e.target.value)}
          className="input-field"
          placeholder="Puré de calabaza, Puré de papa, Puré mixto"
        />
      </div>

      <div>
        <label className="label">Descripción</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="input-field"
          rows={3}
          placeholder="Describí el producto, ingredientes, etc."
        />
      </div>

      {/* Precios por tamaño */}
      <div>
        <label className="label">Precios por tamaño (dejá vacío los que no apliquen)</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(["chica", "mediana", "grande", "unico"] as const).map((size) => (
            <div key={size}>
              <label className="text-xs text-gray-500 capitalize mb-1 block">{size}</label>
              <input
                type="number"
                min="0"
                placeholder="$"
                value={prices[size] ?? ""}
                onChange={(e) => setPrices((p) => ({ ...p, [size]: e.target.value ? Number(e.target.value) : undefined }))}
                className="input-field text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Imagen */}
      <div>
        <label className="label">Foto del producto</label>
        <div className="flex items-center gap-4">
          {imageUrl && (
            <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200">
              <Image src={imageUrl} alt="preview" fill className="object-cover" />
            </div>
          )}
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-outline flex items-center gap-2 text-sm py-2"
            disabled={uploading}
          >
            <FiUpload /> {uploading ? "Subiendo..." : imageUrl ? "Cambiar foto" : "Subir foto"}
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
        </div>
      </div>

      {/* Disponible */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={available}
          onChange={(e) => setAvailable(e.target.checked)}
          className="w-4 h-4 accent-primary"
        />
        <span className="text-sm font-semibold text-gray-600">Disponible en la tienda</span>
      </label>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "Guardando..." : "Guardar producto"}
        </button>
        <button type="button" onClick={onCancel} className="btn-outline">
          Cancelar
        </button>
      </div>
    </form>
  );
}
