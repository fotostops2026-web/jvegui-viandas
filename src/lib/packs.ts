import { Product, ProductSize } from "@/types";

// Cuántas unidades incluye el pack: el primer número del nombre (o de la descripción)
export function detectPackSize(product: Pick<Product, "name" | "description">): number {
  const match = product.name.match(/\b(\d+)\b/) ?? product.description.match(/\b(\d+)\b/);
  return match ? parseInt(match[1]) : 7;
}

// Qué tipo de producto incluye el pack
export function detectPackCategory(product: Pick<Product, "name" | "description">): "Tartas" | "Viandas" {
  const text = (product.name + " " + product.description).toLowerCase();
  return text.includes("tarta") ? "Tartas" : "Viandas";
}

// Si el pack fuerza un tamaño de tarta (ej: "Pack 7 tartas medianas")
export function detectForcedSize(product: Pick<Product, "name" | "description">): ProductSize | null {
  const text = product.name.toLowerCase();
  if (text.includes("mediana")) return "mediana";
  if (text.includes("chica")) return "chica";
  if (text.includes("grande")) return "grande";
  return null;
}

export function packPrice(product: Pick<Product, "prices">): number {
  const prices = product.prices as Record<string, number>;
  return prices.unico ?? Object.values(prices)[0] ?? 0;
}

// Grupo de promo al que pertenece un pack (ej: "Viandas", "Tartas chicas")
export function packGroup(product: Pick<Product, "name" | "description">): {
  key: string;
  category: "Tartas" | "Viandas";
  size: ProductSize | null;
} {
  const category = detectPackCategory(product);
  if (category === "Viandas") return { key: "Viandas", category, size: null };
  const size = detectForcedSize(product);
  const label = size === "chica" ? "Tartas chicas" : size === "mediana" ? "Tartas medianas" : size === "grande" ? "Tartas grandes" : "Tartas";
  return { key: label, category, size };
}
