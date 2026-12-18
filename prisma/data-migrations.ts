// Cambios de datos que se aplican UNA sola vez, durante el build (después de prisma db push).
// Cada migración tiene un id; al terminar se anota en AppSetting y no vuelve a correr.
// Si algo falla, la transacción se deshace entera y el build se corta: la web publicada sigue como estaba.
import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();
type Tx = Prisma.TransactionClient;

function norm(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// ─────────────────────────────────────────────────────────────
// 2026-12-18: menú en tres líneas de viandas + nuevos precios
// ─────────────────────────────────────────────────────────────
const VIANDA_PRICE = { unico: 10000 };
const PURES = ["Puré de calabaza", "Puré de papa", "Puré mixto"];

type ViandaSpec = { name: string; options?: string[] };

const LINES: { section: string; items: ViandaSpec[] }[] = [
  {
    section: "Masa muscular",
    items: [
      { name: "Pechuga de pollo con crema de verdeo y arroz" },
      { name: "Guiso de lentejas con carne" },
      { name: "Milanesa de tofu con arroz y vegetales" },
      { name: "Milanesa de pollo con arroz y vegetales" },
      { name: "Wok de pollo con arroz y vegetales" },
      { name: "Pollo con fideos y espinacas a la crema" },
      { name: "Albóndigas de carne con puré de papa" },
      { name: "Medallones de pollo con arroz y vegetales" },
      { name: "Pastel de papa y carne" },
      { name: "Pastel de bondiola y boniato" },
    ],
  },
  {
    section: "Saludables",
    items: [
      { name: "Guiso de lentejas veggie" },
      { name: "Guiso de lentejas con carne" },
      { name: "Milanesa de tofu con vegetales" },
      { name: "Milanesa de pollo con vegetales" },
      { name: "Medallones de lentejas con arroz y vegetales" },
      { name: "Medallones de pollo con arroz y vegetales" },
      { name: "Soufflé de brócoli con arroz y vegetales" },
      { name: "Soufflé de calabaza con arroz y vegetales" },
      { name: "Soufflé de zapallito con arroz y vegetales" },
      { name: "Wok de tofu con arroz y vegetales" },
      { name: "Wok de pollo con arroz y vegetales" },
      { name: "Pollo con fideos y espinaca a la crema" },
      { name: "Albóndigas de carne con puré", options: PURES },
      { name: "Albóndigas de lentejas con puré", options: PURES },
      { name: "Pastel de papa y carne picada" },
      { name: "Pastel de calabaza y pollo" },
      { name: "Pastel de boniato y bondiola" },
    ],
  },
  {
    section: "Hipocalóricas",
    items: [
      { name: "Milanesa de pollo con vegetales" },
      { name: "Milanesa de tofu con vegetales" },
      { name: "Wok de pollo con vegetales" },
      { name: "Albóndigas de carne con puré de calabaza" },
      { name: "Albóndigas de lentejas con puré de calabaza" },
      { name: "Pastel de pollo y calabaza" },
      { name: "Medallones de pollo con vegetales" },
    ],
  },
];

// Las viandas que ya existían son la línea Saludables, salvo la milanesa de tofu con arroz,
// que coincide con la de Masa muscular.
const EXISTING_GOES_TO: Record<string, string> = {
  [norm("Milanesa de tofu con arroz y vegetales")]: "Masa muscular",
};

const PACKS = [
  { name: "Pack 7 viandas", price: 67000 },
  { name: "Pack 14 viandas", price: 130000 },
  { name: "Pack 7 tartas chicas", price: 53000 },
  { name: "Pack 14 tartas chicas", price: 100000 },
  { name: "Pack 7 tartas medianas", price: 67000 },
  { name: "Pack 14 tartas medianas", price: 130000 },
];
const PACK_DESCRIPTION = "Elegí las que más te gusten y combinalas como quieras.";

const TARTA_PRICES = { chica: 8000, mediana: 10000 };

function isJunkDescription(d: string): boolean {
  const t = d.trim().toLowerCase();
  return t.length <= 3 || t === "asd";
}

async function menuTresLineas(tx: Tx) {
  const all = await tx.product.findMany({ orderBy: { createdAt: "asc" } });

  // 1) Descripciones de relleno ("." / "asd") y typo "vegetes"
  for (const p of all) {
    let d = p.description;
    if (isJunkDescription(d)) d = "";
    d = d.replace(/\bvegetes\b/g, "vegetales").replace(/\bvegerales\b/g, "vegetales");
    if (d !== p.description) {
      await tx.product.update({ where: { id: p.id }, data: { description: d } });
      p.description = d;
    }
  }

  // 2) Tartas: chica $8.000, mediana $10.000
  await tx.product.updateMany({ where: { category: "Tartas" }, data: { prices: TARTA_PRICES } });

  // 3) Packs
  const packs = all.filter((p) => p.category === "Packs");
  for (const [i, spec] of PACKS.entries()) {
    const existing = packs.find((p) => norm(p.name) === norm(spec.name));
    if (existing) {
      await tx.product.update({
        where: { id: existing.id },
        data: { name: spec.name, prices: { unico: spec.price }, sortOrder: i, available: true },
      });
    } else {
      await tx.product.create({
        data: {
          name: spec.name,
          description: PACK_DESCRIPTION,
          category: "Packs",
          prices: { unico: spec.price },
          sortOrder: i,
          available: true,
        },
      });
    }
  }

  // 4) Viandas en tres líneas
  // Primero las disponibles, para reusar esas antes que alguna archivada con el mismo nombre
  const viandas = all
    .filter((p) => p.category === "Viandas")
    .sort((a, b) => Number(b.available) - Number(a.available));
  const used = new Set<string>();
  const descriptionByName = new Map<string, string>();
  for (const v of viandas) {
    // Solo de productos activos, y la primera que aparece (no la pisa una archivada)
    if (v.available && v.description && !descriptionByName.has(norm(v.name))) descriptionByName.set(norm(v.name), v.description);
  }

  for (const { section, items } of LINES) {
    for (const [i, spec] of items.entries()) {
      const key = norm(spec.name);
      const existing = viandas.find(
        (v) =>
          !used.has(v.id) &&
          norm(v.name) === key &&
          (v.section === section || (!v.section && (EXISTING_GOES_TO[key] ?? "Saludables") === section))
      );
      const data = {
        name: spec.name,
        section,
        options: spec.options ?? [],
        prices: VIANDA_PRICE,
        sortOrder: i,
        available: true,
      };
      if (existing) {
        used.add(existing.id);
        await tx.product.update({ where: { id: existing.id }, data });
      } else {
        const created = await tx.product.create({
          data: { ...data, category: "Viandas", description: descriptionByName.get(key) ?? "" },
        });
        used.add(created.id);
      }
    }
  }

  // Viandas viejas que no están en ninguna línea: se archivan (no se borran)
  const leftovers = viandas.filter((v) => !used.has(v.id) && v.available);
  for (const v of leftovers) {
    await tx.product.update({ where: { id: v.id }, data: { available: false } });
  }
  if (leftovers.length) console.log(`[datos] Viandas archivadas: ${leftovers.map((v) => v.name).join(" | ")}`);
}

const MIGRATIONS: { id: string; run: (tx: Tx) => Promise<void> }[] = [
  { id: "2026-12-18-menu-tres-lineas", run: menuTresLineas },
];

async function main() {
  for (const m of MIGRATIONS) {
    const key = `migration:${m.id}`;
    const done = await prisma.appSetting.findUnique({ where: { key } });
    if (done) {
      console.log(`[datos] ${m.id}: ya aplicada.`);
      continue;
    }
    await prisma.$transaction(
      async (tx) => {
        await m.run(tx);
        await tx.appSetting.create({ data: { key, value: new Date().toISOString() } });
      },
      { timeout: 60000, maxWait: 20000 }
    );
    console.log(`[datos] ${m.id}: aplicada.`);
  }
}

main()
  .catch((err) => {
    console.error("[datos] Error:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
