"use client";

import { useEffect, useMemo, useState } from "react";
import { Product, ProductPrices, ProductSize } from "@/types";
import { FiSave, FiRotateCcw } from "react-icons/fi";
import toast from "react-hot-toast";

const SIZES: { key: ProductSize; label: string }[] = [
  { key: "chica", label: "Chica" },
  { key: "mediana", label: "Mediana" },
  { key: "grande", label: "Grande" },
  { key: "unico", label: "Único" },
];

const CATEGORY_ORDER = ["Packs", "Tartas", "Viandas", "Extras", "Otro"];

// Lo que se escribe en cada casilla: texto para poder dejarla vacía
type Draft = Record<string, Partial<Record<ProductSize, string>>>;

function toDraft(prices: ProductPrices): Partial<Record<ProductSize, string>> {
  const out: Partial<Record<ProductSize, string>> = {};
  for (const { key } of SIZES) {
    const v = prices[key];
    out[key] = v !== undefined && v !== null ? String(v) : "";
  }
  return out;
}

function fromDraft(draft: Partial<Record<ProductSize, string>>): ProductPrices | string {
  const out: ProductPrices = {};
  for (const { key, label } of SIZES) {
    const raw = (draft[key] ?? "").trim();
    if (!raw) continue;
    const n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) return `${label}: "${raw}" no es un precio válido`;
    out[key] = Math.round(n);
  }
  if (Object.keys(out).length === 0) return "tiene que tener al menos un precio";
  return out;
}

export default function AdminPricesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [draft, setDraft] = useState<Draft>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/products/all");
    const data: Product[] = res.ok ? await res.json() : [];
    setProducts(data);
    setDraft(Object.fromEntries(data.map((p) => [p.id, toDraft(p.prices)])));
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const changedIds = useMemo(
    () =>
      products
        .filter((p) => JSON.stringify(toDraft(p.prices)) !== JSON.stringify(draft[p.id]))
        .map((p) => p.id),
    [products, draft]
  );

  const grouped = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const visible = products.filter((p) => !q || p.name.toLowerCase().includes(q));
    const cats = [...new Set([...CATEGORY_ORDER, ...visible.map((p) => p.category)])];
    return cats
      .map((cat) => ({
        cat,
        items: visible
          .filter((p) => p.category === cat)
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      }))
      .filter((g) => g.items.length > 0);
  }, [products, filter]);

  const setCell = (id: string, size: ProductSize, value: string) =>
    setDraft((d) => ({ ...d, [id]: { ...d[id], [size]: value } }));

  const saveAll = async () => {
    const payload: { product: Product; prices: ProductPrices }[] = [];
    for (const id of changedIds) {
      const product = products.find((p) => p.id === id)!;
      const result = fromDraft(draft[id]);
      if (typeof result === "string") {
        toast.error(`${product.name}: ${result}`);
        return;
      }
      payload.push({ product, prices: result });
    }

    setSaving(true);
    const results = await Promise.all(
      payload.map(({ product, prices }) =>
        fetch(`/api/products/${product.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prices }),
        }).then((r) => r.ok)
      )
    );
    setSaving(false);

    const failed = results.filter((ok) => !ok).length;
    if (failed) toast.error(`No se pudieron guardar ${failed} productos`);
    else toast.success(`${payload.length} precios actualizados`);
    load();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-800">Precios</h1>
          <p className="text-gray-500 text-sm">
            Editá todos los precios juntos. Dejá vacío un tamaño que no se vende.
          </p>
        </div>
        <div className="flex gap-2 self-start">
          <button
            onClick={() => setDraft(Object.fromEntries(products.map((p) => [p.id, toDraft(p.prices)])))}
            disabled={!changedIds.length || saving}
            className="btn-outline flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FiRotateCcw /> Deshacer
          </button>
          <button onClick={saveAll} disabled={!changedIds.length || saving} className="btn-primary flex items-center gap-2">
            <FiSave /> {saving ? "Guardando..." : `Guardar${changedIds.length ? ` (${changedIds.length})` : ""}`}
          </button>
        </div>
      </div>

      <input
        className="input-field mb-6 max-w-sm"
        placeholder="Buscar producto..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />

      {loading ? (
        <div className="text-center py-12 text-gray-400">Cargando...</div>
      ) : (
        <div className="space-y-8">
          {grouped.map(({ cat, items }) => (
            <div key={cat} className="bg-white rounded-2xl shadow-sm overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-100">
                    <th className="px-4 py-3 font-heading text-base font-bold text-gray-700">{cat}</th>
                    {SIZES.map((s) => (
                      <th key={s.key} className="px-2 py-3 font-semibold w-32">{s.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((p) => (
                    <tr
                      key={p.id}
                      className={`border-b border-gray-50 last:border-0 ${changedIds.includes(p.id) ? "bg-secondary/15" : ""}`}
                    >
                      <td className="px-4 py-2 font-semibold text-gray-800">
                        {p.name}
                        {p.section && <span className="ml-2 text-xs font-semibold text-accent">{p.section}</span>}
                        {!p.available && <span className="ml-2 badge bg-gray-100 text-gray-500">Archivado</span>}
                      </td>
                      {SIZES.map((s) => (
                        <td key={s.key} className="px-2 py-2">
                          <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                            <input
                              type="number"
                              inputMode="numeric"
                              min={0}
                              value={draft[p.id]?.[s.key] ?? ""}
                              onChange={(e) => setCell(p.id, s.key, e.target.value)}
                              className="w-full border border-gray-200 rounded-lg pl-6 pr-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                            />
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
