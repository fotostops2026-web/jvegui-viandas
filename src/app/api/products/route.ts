import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

// GET /api/products — lista pública de productos disponibles
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");

  const where: { available?: boolean; category?: string } = { available: true };
  if (category && category !== "Todos") where.category = category;

  const products = await prisma.product.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json(products);
}

// POST /api/products — crear producto (solo admin, validado en el cliente con sesión)
export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await req.json();
  const { name, description, category, section, options, prices, imageUrl, available } = body;

  if (!name || !category || !prices) {
    return NextResponse.json({ error: "Faltan campos obligatorios" }, { status: 400 });
  }

  const product = await prisma.product.create({
    data: {
      name,
      description: description ?? "",
      category,
      section: section || null,
      options: Array.isArray(options) ? options : [],
      prices,
      imageUrl,
      available: available ?? true,
    },
  });

  return NextResponse.json(product, { status: 201 });
}
