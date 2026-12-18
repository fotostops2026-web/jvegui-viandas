// Aplica los precios de prisma/precios.json a la base, durante el build.
// - Solo corre si el contenido cambió desde la última vez (guarda un hash en AppSetting),
//   así los cambios hechos a mano en /admin no se pisan en cada deploy.
// - Si algún nombre no coincide con un producto, no cambia nada y corta el build,
//   para que el error se note y la web publicada siga como estaba.
import { PrismaClient, Prisma } from "@prisma/client";
import { createHash } from "crypto";
import { readFileSync } from "fs";
import { join } from "path";

const SIZES = ["chica", "mediana", "grande", "unico"] as const;
type Size = (typeof SIZES)[number];
type PriceUpdate = Partial<Record<Size, number | null>>;

const SETTING_KEY = "precios_json_hash";

export function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function validate(productos: unknown): Record<string, PriceUpdate> {
  if (typeof productos !== "object" || productos === null || Array.isArray(productos)) {
    throw new Error('"productos" tiene que ser un objeto { "Nombre": { "chica": 1000 } }');
  }
  const out: Record<string, PriceUpdate> = {};
  for (const [name, prices] of Object.entries(productos as Record<string, unknown>)) {
    if (typeof prices !== "object" || prices === null || Array.isArray(prices)) {
      throw new Error(`"${name}": los precios tienen que ser un objeto`);
    }
    const update: PriceUpdate = {};
    for (const [size, value] of Object.entries(prices as Record<string, unknown>)) {
      if (!SIZES.includes(size as Size)) {
        throw new Error(`"${name}": tamaño "${size}" no válido (usá ${SIZES.join(", ")})`);
      }
      if (value !== null && (typeof value !== "number" || !Number.isFinite(value) || value <= 0)) {
        throw new Error(`"${name}" ${size}: el precio tiene que ser un número mayor a 0 o null`);
      }
      update[size as Size] = value as number | null;
    }
    out[name] = update;
  }
  return out;
}

async function main() {
  const file = JSON.parse(readFileSync(join(__dirname, "precios.json"), "utf8"));
  const updates = validate(file.productos ?? {});
  const names = Object.keys(updates);

  if (names.length === 0) {
    console.log("[precios] precios.json vacío: no hay nada para aplicar.");
    return;
  }

  const hash = createHash("sha256").update(JSON.stringify(updates)).digest("hex");
  const prisma = new PrismaClient();
  try {
    const applied = await prisma.appSetting.findUnique({ where: { key: SETTING_KEY } });
    if (applied?.value === hash) {
      console.log("[precios] precios.json ya estaba aplicado: no se cambia nada.");
      return;
    }

    const products = await prisma.product.findMany();
    const byName = new Map<string, typeof products>();
    for (const p of products) {
      // Se puede nombrar como "Nombre" o, si se repite en varias líneas, "Nombre (Línea)"
      const keys = [normalizeName(p.name)];
      if (p.section) keys.push(normalizeName(`${p.name} (${p.section})`));
      for (const key of keys) byName.set(key, [...(byName.get(key) ?? []), p]);
    }

    const missing = names.filter((n) => !byName.has(normalizeName(n)));
    const duplicated = names.filter((n) => (byName.get(normalizeName(n))?.length ?? 0) > 1);
    if (missing.length || duplicated.length) {
      if (missing.length) console.error(`[precios] No encontré estos productos: ${missing.join(" | ")}`);
      if (duplicated.length) console.error(`[precios] Hay más de un producto con este nombre (agregá la línea, ej: "Nombre (Saludables)"): ${duplicated.join(" | ")}`);
      console.error("[precios] No se aplicó ningún precio.");
      process.exit(1);
    }

    const ops: Prisma.PrismaPromise<unknown>[] = [];
    for (const name of names) {
      const product = byName.get(normalizeName(name))![0];
      const next: Record<string, number> = { ...(product.prices as Record<string, number>) };
      for (const [size, value] of Object.entries(updates[name])) {
        if (value === null) delete next[size];
        else next[size] = value;
      }
      if (Object.keys(next).length === 0) {
        throw new Error(`"${name}" quedaría sin ningún precio`);
      }
      ops.push(prisma.product.update({ where: { id: product.id }, data: { prices: next } }));
      console.log(`[precios] ${product.name}: ${JSON.stringify(next)}`);
    }
    ops.push(
      prisma.appSetting.upsert({
        where: { key: SETTING_KEY },
        create: { key: SETTING_KEY, value: hash },
        update: { value: hash },
      })
    );
    await prisma.$transaction(ops);
    console.log(`[precios] Listo: ${names.length} productos actualizados.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("[precios] Error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
