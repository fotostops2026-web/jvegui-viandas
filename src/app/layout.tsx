import type { Metadata } from "next";
import { Playfair_Display, Quicksand } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { Toaster } from "react-hot-toast";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  variable: "--font-quicksand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "JVEGUI Viandas Saludables",
  description: "Viandas y tartas saludables artesanales. Pedidos a domicilio o retiro en CABA.",
  keywords: ["viandas saludables", "tartas", "comida sana", "CABA", "GBA"],
  icons: {
    icon: "/logo.jpeg",
    apple: "/logo.jpeg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${playfair.variable} ${quicksand.variable}`}>
      <body className="bg-cream font-body text-gray-800">
        <CartProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                fontFamily: "var(--font-quicksand)",
                background: "#3D5A2A",
                color: "#F5EFE8",
              },
            }}
          />
        </CartProvider>
      </body>
    </html>
  );
}
