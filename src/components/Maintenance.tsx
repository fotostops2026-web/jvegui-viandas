import Image from "next/image";

// Pantalla de mantenimiento: una palta colgando de una grúa.
// Se activa/desactiva con MAINTENANCE en src/app/(store)/page.tsx
export default function Maintenance() {
  return (
    <div className="fixed inset-0 z-[60] overflow-auto bg-cream flex flex-col items-center justify-center px-6 py-10 text-center">
      <Image src="/logo.jpeg" alt="JVEGUI Viandas Saludables" width={90} height={90} className="w-20 h-auto mb-4 rounded-xl" priority />

      <svg viewBox="0 0 420 330" className="w-full max-w-md h-auto" role="img" aria-label="Una palta colgando de una grúa">
        {/* suelo */}
        <ellipse cx="210" cy="318" rx="190" ry="8" fill="#B8CC8A" opacity="0.5" />

        {/* grúa: torre reticulada */}
        <g stroke="#E0A526" strokeWidth="5" strokeLinecap="round" fill="none">
          <line x1="70" y1="310" x2="70" y2="40" />
          <line x1="100" y1="310" x2="100" y2="40" />
          {[310, 270, 230, 190, 150, 110, 70].map((y) => (
            <g key={y}>
              <line x1="70" y1={y} x2="100" y2={y - 40} strokeWidth="3" />
              <line x1="70" y1={y - 40} x2="100" y2={y - 40} strokeWidth="3" />
            </g>
          ))}
          {/* pluma */}
          <line x1="40" y1="40" x2="380" y2="40" />
          <line x1="100" y1="60" x2="380" y2="40" strokeWidth="3" />
          {[130, 170, 210, 250, 290, 330].map((x) => (
            <line key={x} x1={x} y1="40" x2={x + 20} y2={58 - ((x - 100) / 280) * 18} strokeWidth="2.5" />
          ))}
          {/* cabina */}
          <line x1="85" y1="40" x2="85" y2="12" strokeWidth="4" />
          <line x1="85" y1="12" x2="40" y2="40" strokeWidth="2.5" />
          <line x1="85" y1="12" x2="300" y2="40" strokeWidth="2.5" />
        </g>
        <rect x="58" y="44" width="54" height="30" rx="5" fill="#3D5A2A" />
        <rect x="64" y="50" width="20" height="14" rx="3" fill="#F5EFE8" opacity="0.85" />
        {/* contrapeso */}
        <rect x="30" y="42" width="26" height="22" rx="3" fill="#6b7280" />
        {/* base */}
        <rect x="52" y="304" width="66" height="12" rx="3" fill="#3D5A2A" />

        {/* carro + cable + palta (se balancea) */}
        <rect x="282" y="34" width="26" height="12" rx="3" fill="#3D5A2A" />
        <g className="origin-[295px_46px] animate-[swing_3s_ease-in-out_infinite]">
          <line x1="295" y1="46" x2="295" y2="132" stroke="#374151" strokeWidth="2" />
          <path d="M288 132 h14 v8 a7 7 0 1 1 -7 -0" fill="none" stroke="#374151" strokeWidth="3" strokeLinecap="round" />

          {/* palta */}
          <path
            d="M295 146 C 318 146, 326 176, 336 206 C 350 248, 330 290, 295 290 C 260 290, 240 248, 254 206 C 264 176, 272 146, 295 146 Z"
            fill="#3D5A2A"
          />
          <path
            d="M295 158 C 313 158, 318 182, 326 208 C 337 244, 321 278, 295 278 C 269 278, 253 244, 264 208 C 272 182, 277 158, 295 158 Z"
            fill="#C9DB8F"
          />
          <ellipse cx="295" cy="242" rx="22" ry="25" fill="#C96B5A" />
          <ellipse cx="288" cy="234" rx="6" ry="8" fill="#fff" opacity="0.35" />
          {/* carita */}
          <circle cx="284" cy="196" r="3.5" fill="#1f2937" />
          <circle cx="306" cy="196" r="3.5" fill="#1f2937" />
          <path d="M288 206 q7 6 14 0" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="277" cy="204" r="4" fill="#C96B5A" opacity="0.4" />
          <circle cx="313" cy="204" r="4" fill="#C96B5A" opacity="0.4" />
          {/* casco */}
          <path d="M276 168 a19 15 0 0 1 38 0 z" fill="#E0A526" />
          <rect x="271" y="166" width="48" height="5" rx="2.5" fill="#E0A526" />
        </g>

        {/* cartel de obra */}
        <g transform="translate(150 246)">
          <rect x="-2" y="40" width="5" height="30" fill="#6b7280" />
          <rect x="47" y="40" width="5" height="30" fill="#6b7280" />
          <rect x="-12" y="0" width="74" height="44" rx="6" fill="#E0A526" />
          <path d="M-4 8 h58 v28 h-58 z" fill="none" stroke="#1f2937" strokeWidth="2" />
          <text x="25" y="27" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1f2937">OBRA</text>
        </g>
      </svg>

      <h1 className="font-heading text-3xl md:text-5xl font-bold text-primary mt-6">En mantenimiento</h1>
      <p className="text-lg text-gray-600 mt-3">Disculpe las molestias, vuelva más tarde.</p>
      <a
        href="https://wa.me/5491140721819"
        target="_blank"
        rel="noreferrer"
        className="btn-primary mt-8 inline-block"
      >
        Escribinos por WhatsApp
      </a>
    </div>
  );
}
