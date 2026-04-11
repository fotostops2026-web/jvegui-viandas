"use client";

import { Promo, PromoCondition, PromoDiscount } from "@/types";
import { useState } from "react";
import toast from "react-hot-toast";

interface PromoFormProps {
  initialData: Promo | null;
  onSave: () => void;
  onCancel: () => void;
}

export default function PromoForm({ initialData, onSave, onCancel }: PromoFormProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [condType, setCondType] = useState<"quantity" | "combo">(
    (initialData?.condition.type as "quantity" | "combo") ?? "quantity"
  );
  const [minQty, setMinQty] = useState<number>(initialData?.condition.minQty ?? 7);
  const [discType, setDiscType] = useState<"percent" | "fixed">(
    (initialData?.discount.type as "percent" | "fixed") ?? "percent"
  );
  const [discValue, setDiscValue] = useState<number>(initialData?.discount.value ?? 15);
  const [active, setActive] = useState(initialData?.active ?? true);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return toast.error("Ingresá un nombre para la promo");

    const condition: PromoCondition = condType === "quantity"
      ? { type: "quantity", minQty }
      : { type: "combo" };

    const discount: PromoDiscount = { type: discType, value: discValue };

    setSaving(true);
    const method = initialData ? "PATCH" : "POST";
    const url = initialData ? `/api/promos/${initialData.id}` : "/api/promos";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, condition, discount, active }),
      });

      if (!res.ok) throw new Error();
      toast.success(initialData ? "Promo actualizada" : "Promo creada");
      onSave();
    } catch {
      toast.error("Error al guardar la promo");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
      <h2 className="font-heading text-xl font-bold text-gray-800">
        {initialData ? "Editar promo" : "Nueva promo"}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">Nombre de la promo *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
            placeholder="7 tartas especial"
            required
          />
        </div>
        <div>
          <label className="label">Descripción</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input-field"
            placeholder="Ej: Llevá 7 tartas con descuento"
          />
        </div>
      </div>

      {/* Condición */}
      <div className="space-y-3">
        <label className="label">Condición</label>
        <div className="flex gap-3">
          {(["quantity", "combo"] as const).map((t) => (
            <label key={t} className={`flex-1 border-2 rounded-xl px-4 py-3 cursor-pointer text-center text-sm font-semibold transition-all
              ${condType === t ? "border-primary bg-primary/5" : "border-gray-200 hover:border-primary/40"}`}>
              <input type="radio" name="condType" value={t} checked={condType === t} onChange={() => setCondType(t)} className="sr-only" />
              {t === "quantity" ? "Por cantidad mínima" : "Combo especial"}
            </label>
          ))}
        </div>
        {condType === "quantity" && (
          <div>
            <label className="label">Cantidad mínima de productos</label>
            <input
              type="number"
              min={1}
              value={minQty}
              onChange={(e) => setMinQty(Number(e.target.value))}
              className="input-field w-32"
            />
          </div>
        )}
      </div>

      {/* Descuento */}
      <div className="space-y-3">
        <label className="label">Descuento</label>
        <div className="flex gap-3">
          {(["percent", "fixed"] as const).map((t) => (
            <label key={t} className={`flex-1 border-2 rounded-xl px-4 py-3 cursor-pointer text-center text-sm font-semibold transition-all
              ${discType === t ? "border-primary bg-primary/5" : "border-gray-200 hover:border-primary/40"}`}>
              <input type="radio" name="discType" value={t} checked={discType === t} onChange={() => setDiscType(t)} className="sr-only" />
              {t === "percent" ? "Porcentaje (%)" : "Monto fijo ($)"}
            </label>
          ))}
        </div>
        <div>
          <label className="label">{discType === "percent" ? "Porcentaje de descuento" : "Monto a descontar ($)"}</label>
          <input
            type="number"
            min={1}
            value={discValue}
            onChange={(e) => setDiscValue(Number(e.target.value))}
            className="input-field w-32"
          />
          <span className="ml-2 text-sm text-gray-400">{discType === "percent" ? "%" : "$"}</span>
        </div>
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="w-4 h-4 accent-primary" />
        <span className="text-sm font-semibold text-gray-600">Promo activa</span>
      </label>

      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "Guardando..." : "Guardar promo"}
        </button>
        <button type="button" onClick={onCancel} className="btn-outline">
          Cancelar
        </button>
      </div>
    </form>
  );
}
