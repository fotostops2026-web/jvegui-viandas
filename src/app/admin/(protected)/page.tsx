"use client";

import { useEffect, useState, useCallback } from "react";
import { Order, OrderStatus } from "@/types";
import { formatPrice } from "@/lib/promos";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { FiDownload, FiFilter } from "react-icons/fi";
import toast from "react-hot-toast";

const ORDER_STATUSES: { value: string; label: string; color: string }[] = [
  { value: "PENDING", label: "Pendiente", color: "bg-yellow-100 text-yellow-700" },
  { value: "PREPARING", label: "En preparación", color: "bg-blue-100 text-blue-700" },
  { value: "DELIVERED", label: "Entregado", color: "bg-green-100 text-green-700" },
  { value: "CANCELLED", label: "Cancelado", color: "bg-red-100 text-red-700" },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterFrom, setFilterFrom] = useState("");
  const [filterTo, setFilterTo] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterStatus) params.set("status", filterStatus);
    if (filterFrom) params.set("from", filterFrom);
    if (filterTo) params.set("to", filterTo);
    const res = await fetch(`/api/orders?${params}`);
    const data = await res.json();
    setOrders(data);
    setLoading(false);
  }, [filterStatus, filterFrom, filterTo]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (id: string, orderStatus: OrderStatus) => {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus }),
    });
    toast.success("Estado actualizado");
    fetchOrders();
  };

  const handleExport = () => {
    const params = new URLSearchParams();
    if (filterStatus) params.set("status", filterStatus);
    if (filterFrom) params.set("from", filterFrom);
    if (filterTo) params.set("to", filterTo);
    window.open(`/api/admin/export?${params}`, "_blank");
  };

  const statusInfo = (s: string) =>
    ORDER_STATUSES.find((x) => x.value === s) ?? ORDER_STATUSES[0];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-800">Pedidos</h1>
          <p className="text-gray-500 text-sm">{orders.length} pedidos encontrados</p>
        </div>
        <button onClick={handleExport} className="btn-primary flex items-center gap-2 self-start">
          <FiDownload /> Exportar Excel
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-xl p-4 flex flex-wrap gap-3 items-end mb-6 shadow-sm">
        <FiFilter className="text-gray-400 self-center" />
        <div>
          <label className="label text-xs">Estado</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-field text-sm py-1.5"
          >
            <option value="">Todos</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label text-xs">Desde</label>
          <input
            type="date"
            value={filterFrom}
            onChange={(e) => setFilterFrom(e.target.value)}
            className="input-field text-sm py-1.5"
          />
        </div>
        <div>
          <label className="label text-xs">Hasta</label>
          <input
            type="date"
            value={filterTo}
            onChange={(e) => setFilterTo(e.target.value)}
            className="input-field text-sm py-1.5"
          />
        </div>
        <button onClick={fetchOrders} className="btn-primary text-sm py-1.5">
          Filtrar
        </button>
        <button
          onClick={() => { setFilterStatus(""); setFilterFrom(""); setFilterTo(""); }}
          className="text-sm text-gray-400 hover:text-gray-600 underline"
        >
          Limpiar
        </button>
      </div>

      {/* Tabla */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Cargando pedidos...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No hay pedidos</div>
      ) : (
        <>
        {/* Cards — mobile */}
        <div className="md:hidden space-y-3">
          {orders.map((order) => {
            const items = Array.isArray(order.items) ? order.items : [];
            return (
              <div
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                className="bg-white rounded-xl shadow-sm p-4 space-y-2 active:bg-gray-50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-gray-800">{order.customerName}</p>
                    <p className="text-gray-400 text-xs">
                      {format(new Date(order.createdAt), "dd MMM HH:mm", { locale: es })}
                    </p>
                  </div>
                  <span className="font-bold text-primary whitespace-nowrap">
                    {formatPrice(order.total)}
                  </span>
                </div>

                <p className="text-gray-600 text-sm truncate">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {items.map((i: any) => `${i.name} x${i.qty}`).join(", ")}
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="badge bg-gray-100 text-gray-600">
                    {order.deliveryType === "DELIVERY" ? "Envío" : "Retiro"}
                  </span>
                  <span className={`badge ${
                    order.paymentMethod === "TRANSFER" ? "bg-purple-100 text-purple-700" :
                    order.paymentMethod === "CASH" ? "bg-gray-100 text-gray-600" :
                    "bg-blue-100 text-blue-700"
                  }`}>
                    {order.paymentMethod === "TRANSFER" ? "Transfer." :
                     order.paymentMethod === "CASH" ? "Efectivo" : "MP"}
                  </span>
                  <span className={`badge ${order.paymentStatus === "PAID" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                    {order.paymentStatus === "PAID" ? "Pagado" : "Pendiente"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                  <a href={`https://wa.me/549${order.phone}`} target="_blank" rel="noreferrer"
                    className="text-primary text-sm hover:underline">
                    {order.phone}
                  </a>
                  <select
                    value={order.orderStatus}
                    onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                    className={`text-xs font-semibold px-2 py-1 rounded-full border-0 cursor-pointer
                      ${statusInfo(order.orderStatus).color}`}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tabla — desktop */}
        <div className="hidden md:block overflow-x-auto rounded-xl shadow-sm">
          <table className="w-full bg-white text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-gray-500">
                <th className="px-4 py-3 font-semibold">Fecha</th>
                <th className="px-4 py-3 font-semibold">Cliente</th>
                <th className="px-4 py-3 font-semibold">Teléfono</th>
                <th className="px-4 py-3 font-semibold">Productos</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Pago</th>
                <th className="px-4 py-3 font-semibold">Entrega</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const items = Array.isArray(order.items) ? order.items : [];
                return (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                      {format(new Date(order.createdAt), "dd MMM HH:mm", { locale: es })}
                    </td>
                    <td className="px-4 py-3 font-semibold">{order.customerName}</td>
                    <td className="px-4 py-3">
                      <a href={`https://wa.me/549${order.phone}`} target="_blank" rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-primary hover:underline">
                        {order.phone}
                      </a>
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <div className="truncate text-gray-600">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {items.map((i: any) => `${i.name} x${i.qty}`).join(", ")}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold text-primary whitespace-nowrap">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${
                        order.paymentMethod === "TRANSFER" ? "bg-purple-100 text-purple-700" :
                        order.paymentMethod === "CASH" ? "bg-gray-100 text-gray-600" :
                        "bg-blue-100 text-blue-700"
                      }`}>
                        {order.paymentMethod === "TRANSFER" ? "Transfer." :
                         order.paymentMethod === "CASH" ? "Efectivo" : "MP"}
                      </span>
                      <span className={`badge ml-1 ${order.paymentStatus === "PAID" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {order.paymentStatus === "PAID" ? "Pagado" : "Pendiente"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="badge bg-gray-100 text-gray-600">
                        {order.deliveryType === "DELIVERY" ? "Envío" : "Retiro"}
                      </span>
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={order.orderStatus}
                        onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                        className={`text-xs font-semibold px-2 py-1 rounded-full border-0 cursor-pointer
                          ${statusInfo(order.orderStatus).color}`}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}

      {selectedOrder && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-xl shadow-lg w-full max-w-lg max-h-[85vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-heading text-xl font-bold text-gray-800">Detalle del pedido</h2>
                <p className="text-gray-400 text-xs">
                  {format(new Date(selectedOrder.createdAt), "dd MMM yyyy HH:mm", { locale: es })}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <h3 className="font-semibold text-gray-700 mb-1">Cliente</h3>
                <p>{selectedOrder.customerName}</p>
                <a
                  href={`https://wa.me/549${selectedOrder.phone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary hover:underline"
                >
                  {selectedOrder.phone}
                </a>
              </div>

              <div>
                <h3 className="font-semibold text-gray-700 mb-1">Entrega</h3>
                <p>{selectedOrder.deliveryType === "DELIVERY" ? "Envío a domicilio" : "Retiro en local"}</p>
                {selectedOrder.address && <p className="text-gray-600">{selectedOrder.address}</p>}
                {selectedOrder.preferredTime && (
                  <p className="text-gray-600">Horario preferido: {selectedOrder.preferredTime}</p>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-gray-700 mb-1">Productos</h3>
                <ul className="divide-y divide-gray-100">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(Array.isArray(selectedOrder.items) ? selectedOrder.items : []).map((item: any, idx: number) => (
                    <li key={idx} className="py-2 flex justify-between gap-2">
                      <span>
                        {item.name}
                        {item.size && item.size !== "unico" ? ` (${item.size})` : ""} x{item.qty}
                      </span>
                      {item.unitPrice != null && (
                        <span className="text-gray-500 whitespace-nowrap">
                          {formatPrice(item.unitPrice * item.qty)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {selectedOrder.notes && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-1">Notas</h3>
                  <p className="text-gray-600 whitespace-pre-wrap">{selectedOrder.notes}</p>
                </div>
              )}

              <div>
                <h3 className="font-semibold text-gray-700 mb-1">Pago</h3>
                <p>
                  {selectedOrder.paymentMethod === "TRANSFER" ? "Transferencia" :
                   selectedOrder.paymentMethod === "CASH" ? "Efectivo" : "Mercado Pago"}
                  {" · "}
                  {selectedOrder.paymentStatus === "PAID" ? "Pagado" : "Pendiente"}
                </p>
              </div>

              <div className="border-t border-gray-100 pt-3 space-y-1">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Descuento</span>
                    <span>-{formatPrice(selectedOrder.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-primary text-base">
                  <span>Total</span>
                  <span>{formatPrice(selectedOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
