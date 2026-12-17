import Header from "@/components/layout/Header";
import CartSidebar from "@/components/cart/CartSidebar";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <CartSidebar />
      <main>{children}</main>
      <footer id="contacto" className="bg-primary text-cream mt-8">
        <div className="max-w-6xl mx-auto px-4 py-14 grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <h3 className="font-heading text-2xl font-bold">JVEGUI</h3>
            <p className="text-secondary text-sm mt-1">Viandas saludables · tartas y más</p>
            <p className="text-cream/60 text-sm mt-4 max-w-xs">
              Comida casera pensada por una nutricionista. Envíos en CABA, todo llega freezado.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-secondary mb-4">Contacto</p>
            <a href="https://wa.me/5491140721819" target="_blank" rel="noreferrer"
              className="block text-sm text-cream/90 hover:text-secondary transition-colors mb-2">
              WhatsApp · +54 9 11 4072-1819
            </a>
            <a href="https://instagram.com/jvegui" target="_blank" rel="noreferrer"
              className="block text-sm text-cream/90 hover:text-secondary transition-colors">
              Instagram · @jvegui
            </a>
          </div>
          <div>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-secondary mb-4">Pedidos</p>
            <a href="#catalogo" className="block text-sm text-cream/90 hover:text-secondary transition-colors mb-2">Ver el menú</a>
            <a href="#como-funciona" className="block text-sm text-cream/90 hover:text-secondary transition-colors">Cómo funciona</a>
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="max-w-6xl mx-auto px-4 py-5 text-xs text-cream/50">
            © {new Date().getFullYear()} JVEGUI Viandas Saludables
          </p>
        </div>
      </footer>
    </>
  );
}
