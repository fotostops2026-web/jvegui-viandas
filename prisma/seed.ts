import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Crear usuario admin inicial
  const email = process.env.ADMIN_EMAIL || "admin@jvegui.com";
  const password = process.env.ADMIN_PASSWORD || "jveguipatoyjuli";

  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.adminUser.create({
      data: { email, passwordHash, name: "Administrador JVEGUI" },
    });
    console.log(`✅ Admin creado: ${email}`);
  } else {
    console.log(`ℹ️  Admin ya existe: ${email}`);
  }

  // Productos
  const products = [
    // ── Tartas ──
    { name: "Tarta de pollo y champiñón",     category: "Tartas",  prices: { chica: 0, grande: 0 }, available: true, description: "" },
    { name: "Tarta de zapallito",              category: "Tartas",  prices: { chica: 0, grande: 0 }, available: true, description: "" },
    { name: "Tarta de espinaca",               category: "Tartas",  prices: { chica: 0, grande: 0 }, available: true, description: "" },
    { name: "Tarta de jamón y queso",          category: "Tartas",  prices: { chica: 0, grande: 0 }, available: true, description: "" },
    { name: "Tarta de brócoli",                category: "Tartas",  prices: { chica: 0, grande: 0 }, available: true, description: "" },
    { name: "Tarta de atún",                   category: "Tartas",  prices: { chica: 0, grande: 0 }, available: true, description: "" },
    { name: "Tarta de calabaza",               category: "Tartas",  prices: { chica: 0, grande: 0 }, available: true, description: "" },
    { name: "Tarta de choclo",                 category: "Tartas",  prices: { chica: 0, grande: 0 }, available: true, description: "" },
    { name: "Tarta de puerro y champiñón",     category: "Tartas",  prices: { chica: 0, grande: 0 }, available: true, description: "" },
    // ── Viandas ──
    { name: "Wok de pollo con arroz y vegetales",                    category: "Viandas", prices: { unico: 0 }, available: true, description: "" },
    { name: "Medallones de pollo con arroz y vegetales",             category: "Viandas", prices: { unico: 0 }, available: true, description: "" },
    { name: "Medallones de lentejas con arroz y vegetales",          category: "Viandas", prices: { unico: 0 }, available: true, description: "" },
    { name: "Soufflé de calabaza con arroz y vegetales",             category: "Viandas", prices: { unico: 0 }, available: true, description: "" },
    { name: "Soufflé de zapallito con arroz y vegetales",            category: "Viandas", prices: { unico: 0 }, available: true, description: "" },
    { name: "Risotto de quinoa y calabaza",                          category: "Viandas", prices: { unico: 0 }, available: true, description: "" },
    { name: "Pastel de calabaza veggie con soja texturizada",        category: "Viandas", prices: { unico: 0 }, available: true, description: "" },
    { name: "Pastel de papa veggie con soja texturizada",            category: "Viandas", prices: { unico: 0 }, available: true, description: "" },
    { name: "Milanesa de tofu con arroz y vegetales",                category: "Viandas", prices: { unico: 0 }, available: true, description: "" },
    { name: "Wok de tofu con arroz y vegetales",                     category: "Viandas", prices: { unico: 0 }, available: true, description: "" },
    // ── Packs ──
    { name: "Pack 7 viandas a elección",  category: "Packs", prices: { unico: 0 }, available: true, description: "" },
    { name: "Pack 14 viandas",            category: "Packs", prices: { unico: 0 }, available: true, description: "" },
    { name: "Pack 7 tartas chicas",       category: "Packs", prices: { unico: 0 }, available: true, description: "" },
    { name: "Pack 7 tartas medianas",     category: "Packs", prices: { unico: 0 }, available: true, description: "" },
  ];

  for (const p of products) {
    const exists = await prisma.product.findFirst({ where: { name: p.name } });
    if (!exists) {
      await prisma.product.create({ data: p });
      console.log(`✅ Producto creado: ${p.name}`);
    }
  }

  console.log("🌱 Seed completado");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
