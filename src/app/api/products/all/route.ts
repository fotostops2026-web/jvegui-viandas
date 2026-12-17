import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

// GET /api/products/all — lista completa para el admin (incluyendo no disponibles)
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const products = await prisma.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json(products);
}
