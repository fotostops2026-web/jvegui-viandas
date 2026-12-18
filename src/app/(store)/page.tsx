import ProductGrid from "@/components/products/ProductGrid";
import Maintenance from "@/components/Maintenance";
import Image from "next/image";
import { FiTruck, FiThermometer, FiAward, FiArrowRight } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";

const HIGHLIGHTS = [
  { icon: FiAward, title: "Pensadas por una nutricionista", text: "Recetas equilibradas, Nutrición UBA" },
  { icon: FiThermometer, title: "Llegan freezadas", text: "Las guardás y las calentás cuando quieras" },
  { icon: FiTruck, title: "Envíos en CABA", text: "Coordinamos día y horario con vos" },
];

const STEPS = [
  { n: "01", title: "Armá tu pedido", text: "Elegí viandas, tartas o un pack desde el menú." },
  { n: "02", title: "Lo confirmamos", text: "Te escribimos por WhatsApp para coordinar la entrega." },
  { n: "03", title: "Lo recibís", text: "Llega freezado, listo para calentar y disfrutar." },
];

// true = la home muestra el cartel de mantenimiento; false = la tienda normal
const MAINTENANCE = false;

export default function HomePage() {
  if (MAINTENANCE) return <Maintenance />;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary text-cream">
        <div className="absolute -right-32 -top-32 w-[28rem] h-[28rem] rounded-full bg-primary-light/60 blur-3xl" />
        <div className="absolute -left-24 bottom-0 w-80 h-80 rounded-full bg-secondary/10 blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 py-16 md:py-24 grid md:grid-cols-[1.2fr_1fr] gap-12 items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-cream/20 bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-wide uppercase text-secondary">
              Julieta Vega · Nutrición UBA
            </p>
            <h1 className="font-heading text-4xl md:text-6xl font-bold leading-[1.05] mt-6">
              Comida casera y saludable,
              <span className="block text-secondary italic font-semibold">lista en tu freezer.</span>
            </h1>
            <p className="text-cream/75 text-lg mt-6 max-w-lg">
              Viandas y tartas que resuelven tus comidas de la semana. Elegís, te las enviamos
              y las calentás cuando quieras.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <a href="#catalogo" className="btn-accent inline-flex items-center gap-2 text-base px-7 py-3 shadow-lg shadow-black/10">
                Ver el menú <FiArrowRight />
              </a>
              <a
                href="https://wa.me/5491140721819"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-7 py-3 font-semibold text-cream hover:bg-white/10 transition-colors"
              >
                <FaWhatsapp className="w-5 h-5" /> Consultanos
              </a>
            </div>
          </div>

          <div className="relative hidden md:flex justify-center">
            <div className="absolute inset-6 rounded-[2.5rem] bg-secondary/20 rotate-6" />
            <div className="relative rounded-[2.5rem] bg-cream p-10 shadow-2xl shadow-black/20">
              <Image src="/logo.jpeg" alt="JVEGUI Viandas Saludables" width={260} height={260} className="w-60 h-auto" priority />
            </div>
          </div>
        </div>
      </section>

      {/* Diferenciales */}
      <section className="bg-white border-b border-secondary/30">
        <div className="max-w-6xl mx-auto px-4 py-8 grid sm:grid-cols-3 gap-6">
          {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-secondary/25 text-primary flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-gray-800">{title}</p>
                <p className="text-sm text-gray-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Menú */}
      <ProductGrid />

      {/* Cómo funciona */}
      <section id="como-funciona" className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-accent">Así de simple</p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-primary mt-2">¿Cómo funciona?</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {STEPS.map((s) => (
            <div key={s.n} className="relative rounded-3xl bg-white p-8 shadow-sm">
              <span className="font-heading text-5xl font-bold text-secondary/70">{s.n}</span>
              <h3 className="font-heading text-xl font-bold text-primary mt-4">{s.title}</h3>
              <p className="text-gray-500 mt-2">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
