import Header from "@/components/layout/Header";
import CartSidebar from "@/components/cart/CartSidebar";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <CartSidebar />
      <main>{children}</main>
      <footer id="contacto" className="bg-primary text-cream py-10 mt-20">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between gap-6">
          <div>
            <h3 className="font-heading text-xl font-bold mb-2">JVEGUI Viandas Saludables</h3>
            <p className="text-secondary text-sm">Comida artesanal, nutritiva y deliciosa.</p>
            <p className="text-secondary text-sm">CABA, Buenos Aires — Argentina</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-secondary mb-2">Contacto</p>
            <a
              href="https://wa.me/5491140721819"
              target="_blank"
              rel="noreferrer"
              className="text-cream hover:text-secondary text-sm transition-colors"
            >
              📱 +54 9 11 4072-1819
            </a>
          </div>
        </div>
        <p className="text-center text-secondary/60 text-xs mt-8">
          © {new Date().getFullYear()} JVEGUI Viandas Saludables — Todos los derechos reservados
        </p>
      </footer>
    </>
  );
}
