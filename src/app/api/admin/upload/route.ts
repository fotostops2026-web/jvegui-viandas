import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import { uploadImage } from "@/lib/cloudinary";

// POST /api/admin/upload — sube imagen a Cloudinary, devuelve URL
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { base64 } = body;

  if (!base64) {
    return NextResponse.json({ error: "No se recibió imagen" }, { status: 400 });
  }

  try {
    const url = await uploadImage(base64);
    return NextResponse.json({ url });
  } catch (err) {
    console.error("[Upload] Error:", err);
    return NextResponse.json({ error: "Error al subir imagen" }, { status: 500 });
  }
}
