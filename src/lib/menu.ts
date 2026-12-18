// Líneas de viandas, en el orden en que se muestran en el menú
export const VIANDA_SECTIONS = [
  {
    key: "Masa muscular",
    title: "Aumento de masa muscular",
    subtitle: "Más de 50 g de proteína y más de 70 g de carbohidratos",
  },
  {
    key: "Saludables",
    title: "Saludables",
    subtitle: "Equilibradas en sus 3 macronutrientes",
  },
  {
    key: "Hipocalóricas",
    title: "Hipocalóricas",
    subtitle: "Más proteína y vegetales: menos de 500 kcal y más de 40 g de proteína",
  },
] as const;

export const SECTION_KEYS: string[] = VIANDA_SECTIONS.map((s) => s.key);

// Nombre con el que un producto va al carrito, al pedido y al WhatsApp
export function cartItemName(name: string, section?: string | null, option?: string | null): string {
  let out = name.trim();
  if (option) out += ` (${option})`;
  if (section) out += ` · ${section}`;
  return out;
}
