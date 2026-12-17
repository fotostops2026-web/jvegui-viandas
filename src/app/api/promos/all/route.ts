import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

// GET /api/promos/all — todas las promos (admin, incluyendo inactivas)
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const promos = await prisma.promo.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(promos);
}
