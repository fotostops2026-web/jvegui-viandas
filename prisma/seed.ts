import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Crear usuario admin inicial
  const email = process.env.ADMIN_EMAIL || "admin@jvegui.com";
  const password = process.env.ADMIN_PASSWORD || "admin123";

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

  // Productos de ejemplo
  const products = [
    {
      name: "Tarta de Verduras",
      description: "Tarta casera de espinaca y ricota con masa integral. Sin conservantes.",
      category: "Tartas",
      prices: { chica: 1800, mediana: 2800, grande: 3800 },
      available: true,
    },
    {
      name: "Tarta de Pollo",
      description: "Relleno de pollo al verdeo con puerro y crema de verduras. Masa crocante.",
      category: "Tartas",
      prices: { chica: 2000, mediana: 3000, grande: 4200 },
      available: true,
    },
    {
      name: "Vianda de Lunes",
      description: "Arroz integral con vegetales salteados y proteína a elección. Apto celiaco.",
      category: "Viandas",
      prices: { chica: 1500, mediana: 2200 },
      available: true,
    },
    {
      name: "Combo Semanal x5",
      description: "5 viandas para toda la semana. Menú variado, nutritivo y delicioso.",
      category: "Combos",
      prices: { unico: 9500 },
      available: true,
    },
  ];

  for (const p of products) {
    const exists = await prisma.product.findFirst({ where: { name: p.name } });
    if (!exists) {
      await prisma.product.create({ data: p });
      console.log(`✅ Producto creado: ${p.name}`);
    }
  }

  // Promo de ejemplo
  const promo = await prisma.promo.findFirst({ where: { name: "7 tartas" } });
  if (!promo) {
    await prisma.promo.create({
      data: {
        name: "7 tartas",
        description: "Llevá 7 tartas y pagás precio especial",
        condition: { type: "quantity", minQty: 7, category: "Tartas" },
        discount: { type: "percent", value: 15 },
        active: true,
      },
    });
    console.log("✅ Promo creada: 7 tartas");
  }

  console.log("🌱 Seed completado");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
