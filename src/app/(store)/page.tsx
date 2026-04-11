import ProductGrid from "@/components/products/ProductGrid";
import Image from "next/image";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary to-primary-light text-cream py-20 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_80%,_#B8CC8A_0%,_transparent_50%)]" />
        <div className="relative max-w-3xl mx-auto flex flex-col items-center">
          {/* Logo grande en el hero */}
          <Image
            src="/logo.jpeg"
            alt="JVEGUI Viandas Saludables"
            width={180}
            height={180}
            className="w-36 md:w-44 h-auto object-contain mb-6 drop-shadow-lg"
            priority
          />
          <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-3">
            Viandas saludables congeladas
          </p>
          <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4">
            Viandas saludables
            <br />
            <span className="text-secondary">tartas y más...</span>
          </h1>
          <p className="text-cream/80 text-lg mb-4 max-w-xl mx-auto">
            Platos que resuelven tus comidas diarias. Envíos a CABA.
          </p>
          <div className="flex items-center justify-center gap-6 mb-8 text-cream/90 text-sm font-semibold">
            <span>🩺 Nutrición (UBA)</span>
            <span>👩 Juli Vega</span>
          </div>
          <a href="#catalogo" className="btn-accent inline-block text-base px-8 py-3">
            Ver menú →
          </a>
        </div>
      </section>

      {/* Cómo funciona */}
      <section id="como-funciona" className="bg-white py-12 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              icon: "💬",
              title: "Hacé tu pedido",
              text: "Elegís lo que querés y nos llega por WhatsApp",
            },
            {
              icon: "✅",
              title: "Te confirmamos",
              text: "Coordinamos la entrega según tu horario y zona",
            },
            {
              icon: "🎉",
              title: "¡Listo!",
              text: "Recibís tus viandas listas para calentar y disfrutar",
            },
          ].map((feature) => (
            <div key={feature.title} className="flex flex-col items-center text-center gap-3 p-6 rounded-2xl bg-cream/60">
              <div className="w-14 h-14 rounded-full bg-secondary/30 flex items-center justify-center text-2xl">
                {feature.icon}
              </div>
              <h3 className="font-heading text-lg font-bold text-primary">{feature.title}</h3>
              <p className="text-sm text-gray-500">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Menú de productos */}
      <ProductGrid />

      {/* Banner promo */}
      <section className="bg-secondary/30 py-12 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-primary mb-3">
            🎁 Llevá 7 tartas y pagás menos
          </h2>
          <p className="text-gray-600 mb-6">
            Cuando armás un pedido con 7 o más tartas, aplicamos automáticamente un 15% de descuento.
            ¡Ideal para la semana!
          </p>
          <a href="#catalogo" className="btn-primary inline-block">
            Armar mi pedido
          </a>
        </div>
      </section>
    </>
  );
}
