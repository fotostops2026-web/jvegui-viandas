"use client";

import { useEffect, useState } from "react";
import { Promo } from "@/types";
import { FiPlus, FiTrash2, FiEdit2 } from "react-icons/fi";
import toast from "react-hot-toast";
import PromoForm from "@/components/admin/PromoForm";

export default function AdminPromosPage() {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Promo | null>(null);

  const fetchPromos = async () => {
    setLoading(true);
    const res = await fetch("/api/promos/all");
    const data = await res.json();
    setPromos(data);
    setLoading(false);
  };

  useEffect(() => { fetchPromos(); }, []);

  const deletePromo = async (id: string) => {
    if (!confirm("¿Eliminar esta promo?")) return;
    await fetch(`/api/promos/${id}`, { method: "DELETE" });
    toast.success("Promo eliminada");
    fetchPromos();
  };

  const toggleActive = async (promo: Promo) => {
    await fetch(`/api/promos/${promo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !promo.active }),
    });
    toast.success(promo.active ? "Promo desactivada" : "Promo activada");
    fetchPromos();
  };

  const handleSave = () => {
    setShowForm(false);
    setEditing(null);
    fetchPromos();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-800">Promociones</h1>
          <p className="text-gray-500 text-sm">{promos.length} promos configuradas</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="btn-primary flex items-center gap-2 self-start"
        >
          <FiPlus /> Nueva promo
        </button>
      </div>

      {(showForm || editing) && (
        <div className="mb-6">
          <PromoForm
            initialData={editing}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditing(null); }}
          />
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">Cargando...</div>
      ) : promos.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No hay promos configuradas</div>
      ) : (
        <div className="space-y-3">
          {promos.map((promo) => (
            <div key={promo.id} className={`bg-white rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center gap-4 ${!promo.active ? "opacity-60" : ""}`}>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-800">{promo.name}</h3>
                  <span className={`badge ${promo.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {promo.active ? "Activa" : "Inactiva"}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">{promo.description}</p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-400">
                  <span>Condición: {promo.condition.type === "quantity" ? `mín. ${promo.condition.minQty} unidades` : "combo"}</span>
                  <span>Descuento: {promo.discount.type === "percent" ? `${promo.discount.value}%` : `$${promo.discount.value}`}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => toggleActive(promo)}
                  className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors"
                >
                  {promo.active ? "Desactivar" : "Activar"}
                </button>
                <button
                  onClick={() => { setEditing(promo); setShowForm(false); }}
                  className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <FiEdit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deletePromo(promo.id)}
                  className="p-2 border border-red-100 text-red-400 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
