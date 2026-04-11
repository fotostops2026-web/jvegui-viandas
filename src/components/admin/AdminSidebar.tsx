"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { FiShoppingBag, FiPackage, FiTag, FiLogOut, FiHome } from "react-icons/fi";

const NAV = [
  { href: "/admin", label: "Pedidos", icon: FiShoppingBag, exact: true },
  { href: "/admin/products", label: "Productos", icon: FiPackage },
  { href: "/admin/promos", label: "Promos", icon: FiTag },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 bg-primary text-cream flex flex-col shrink-0">
      {/* Logo */}
      <div className="p-5 border-b border-white/10">
        <p className="font-heading text-lg font-bold">🥗 JVEGUI</p>
        <p className="text-xs text-secondary opacity-70 mt-0.5">Panel de administración</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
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
  );
}
