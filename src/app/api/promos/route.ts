import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import { prisma } from "@/lib/prisma";

// GET /api/promos — promos activas (para aplicar en carrito)
export async function GET() {
  const promos = await prisma.promo.findMany({
    where: { active: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(promos);
}

// POST /api/promos — crear promo
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, description, condition, discount, active } = body;

  if (!name || !condition || !discount) {
    return NextResponse.json({ error: "Faltan campos obligatorios" }, { status: 400 });
  }

  const promo = await prisma.promo.create({
    data: { name, description: description ?? "", condition, discount, active: active ?? true },
  });

  return NextResponse.json(promo, { status: 201 });
}
