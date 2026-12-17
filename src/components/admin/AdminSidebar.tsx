"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { FiShoppingBag, FiPackage, FiTag, FiLogOut, FiHome, FiMenu, FiX, FiDollarSign } from "react-icons/fi";

const NAV = [
  { href: "/admin", label: "Pedidos", icon: FiShoppingBag, exact: true },
  { href: "/admin/products", label: "Productos", icon: FiPackage },
  { href: "/admin/precios", label: "Precios", icon: FiDollarSign },
  { href: "/admin/promos", label: "Promos", icon: FiTag },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Barra superior móvil */}
      <div className="md:hidden fixed top-0 inset-x-0 h-14 bg-primary text-cream flex items-center justify-between px-4 z-30 shadow-sm">
        <p className="font-heading text-base font-bold">🥗 JVEGUI</p>
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Abrir menú"
          className="p-2 -mr-2 text-cream"
        >
          <FiMenu className="w-6 h-6" />
        </button>
      </div>

      {/* Fondo oscuro al abrir el menú en móvil */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/40 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`w-64 md:w-56 bg-primary text-cream flex flex-col shrink-0
          fixed inset-y-0 left-0 z-40 transform transition-transform duration-200
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:static md:translate-x-0 md:z-auto`}
      >
        {/* Logo */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="font-heading text-lg font-bold">🥗 JVEGUI</p>
            <p className="text-xs text-secondary opacity-70 mt-0.5">Panel de administración</p>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            aria-label="Cerrar menú"
            className="md:hidden p-1 text-cream/80 hover:text-white"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors
                  ${active
                    ? "bg-white/20 text-white"
                    : "text-secondary/80 hover:bg-white/10 hover:text-white"
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-white/10 space-y-1">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-secondary/70 hover:bg-white/10 hover:text-white transition-colors"
          >
            <FiHome className="w-4 h-4" /> Ver tienda
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-secondary/70 hover:bg-white/10 hover:text-white transition-colors w-full"
          >
            <FiLogOut className="w-4 h-4" /> Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}
