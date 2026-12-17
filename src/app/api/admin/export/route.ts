import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import * as XLSX from "xlsx";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// GET /api/admin/export — descarga pedidos como .xlsx
export async function GET(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {};
  if (status) where.orderStatus = status;
  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = new Date(from);
    if (to) where.createdAt.lte = new Date(to + "T23:59:59");
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  const rows = orders.map((o) => {
    const items = Array.isArray(o.items) ? o.items : [];
    const itemsStr = items
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((i: any) => `${i.name} (${i.size}) x${i.qty} = $${i.unitPrice * i.qty}`)
      .join(" | ");

    return {
      Fecha: new Date(o.createdAt).toLocaleString("es-AR"),
      Cliente: o.customerName,
      Teléfono: o.phone,
      Productos: itemsStr,
      Subtotal: o.subtotal,
      Descuento: o.discountAmount,
      Total: o.total,
      Entrega: o.deliveryType === "DELIVERY" ? "Envío" : "Retiro",
      Dirección: o.address ?? "-",
      "Horario preferido": o.preferredTime ?? "-",
      Pago: o.paymentMethod === "MERCADOPAGO" ? "MercadoPago" : "Efectivo/Transferencia",
      "Estado pago": o.paymentStatus,
      "Estado pedido": o.orderStatus,
    };
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Pedidos");

  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="pedidos-jvegui.xlsx"`,
    },
  });
}
