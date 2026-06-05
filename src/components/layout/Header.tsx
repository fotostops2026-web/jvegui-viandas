"use client";

import { useCart } from "@/context/CartContext";
import { FiShoppingCart, FiMenu, FiX, FiInstagram } from "react-icons/fi";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function Header() {
  const { totalItems, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-secondary/30">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <Image
            src="/logo.jpeg"
            alt="JVEGUI Viandas Saludables"
            width={120}
            height={48}
            className="h-12 w-auto object-contain"
            priority
          />
        </Link>

        {/* Nav desktop */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-gray-600">
          <a href="#catalogo" className="hover:text-primary transition-colors">Menú</a>
          <a href="#como-funciona" className="hover:text-primary transition-colors">¿Cómo funciona?</a>
          <a href="#contacto" className="hover:text-primary transition-colors">Contacto</a>
        </nav>

        <div className="flex items-center gap-3">
          {/* Instagram */}
          <a
            href="https://instagram.com/jvegui"
            target="_blank"
            rel="noreferrer"
            className="p-2 rounded-full hover:bg-secondary/30 transition-colors"
            aria-label="Instagram"
          >
            <FiInstagram className="w-5 h-5 text-primary" />
          </a>

          {/* Botón carrito */}
          <button
            onClick={openCart}
            className="relative p-2 rounded-full hover:bg-secondary/30 transition-colors"
            aria-label="Abrir carrito"
          >
            <FiShoppingCart className="w-6 h-6 text-primary" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-accent text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {totalItems > 9 ? "9+" : totalItems}
              </span>
            )}
          </button>

          {/* Menú hamburguesa mobile */}
          <button
            className="md:hidden p-2 rounded-full hover:bg-secondary/30 transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menú"
          >
            {menuOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      {menuOpen && (
        <div className="md:hidden bg-cream border-t border-secondary/30 px-4 py-3 flex flex-col gap-3 text-sm font-semibold">
          <a href="#catalogo" onClick={() => setMenuOpen(false)} className="py-1 hover:text-primary">Menú</a>
          <a href="#como-funciona" onClick={() => setMenuOpen(false)} className="py-1 hover:text-primary">¿Cómo funciona?</a>
          <a href="#contacto" onClick={() => setMenuOpen(false)} className="py-1 hover:text-primary">Contacto</a>
        </div>
      )}
    </header>
  );
}
