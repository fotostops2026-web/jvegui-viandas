import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/promos/all — todas las promos (admin, incluyendo inactivas)
export async function GET() {
  const promos = await prisma.promo.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(promos);
}
