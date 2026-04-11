# JVEGUI Viandas Saludables — Guía de configuración

## Requisitos previos

- Node.js 18 o superior
- Cuenta en [Supabase](https://supabase.com) (gratuita)
- Cuenta en [Cloudinary](https://cloudinary.com) (gratuita)
- (Opcional) Cuenta en [MercadoPago Developers](https://www.mercadopago.com.ar/developers)

---

## Paso 1 — Instalar dependencias

```bash
npm install
```

## Paso 2 — Configurar variables de entorno

```bash
cp .env.example .env.local
```

Editá `.env.local` y completá:

| Variable | Dónde obtenerla |
|---|---|
| `DATABASE_URL` | Supabase → Settings → Database → URI |
| `NEXTAUTH_SECRET` | Ejecutar: `openssl rand -base64 32` |
| `CLOUDINARY_*` | Cloudinary → Dashboard |
| `MERCADOPAGO_ACCESS_TOKEN` | MP Developers → Credenciales |
| `GOOGLE_SHEETS_WEBHOOK_URL` | Apps Script → Publicar como Web App |

## Paso 3 — Crear la base de datos

```bash
npm run db:push
```

## Paso 4 — Crear usuario admin y datos de ejemplo

```bash
npm run db:seed
```

El admin por defecto usa las credenciales de `ADMIN_EMAIL` y `ADMIN_PASSWORD` de tu `.env.local`.

## Paso 5 — Iniciar en desarrollo

```bash
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000)

Panel admin: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## Deploy en Vercel

1. Subí el proyecto a GitHub
2. Creá un nuevo proyecto en [Vercel](https://vercel.com)
3. Conectá el repo
4. Agregá todas las variables de entorno del `.env.example` en Vercel → Settings → Environment Variables
5. Cambiá `NEXTAUTH_URL` por tu dominio de Vercel (ej: `https://jvegui.vercel.app`)
6. Deploy automático en cada push a `main`

---

## Estructura del proyecto

```
src/
├── app/
│   ├── (store)/          ← Tienda pública
│   │   ├── page.tsx      ← Página de inicio con catálogo
│   │   └── checkout/     ← Flujo de pago
│   ├── admin/            ← Panel protegido
│   │   ├── page.tsx      ← Gestión de pedidos
│   │   ├── products/     ← Gestión de productos
│   │   └── promos/       ← Gestión de promos
│   └── api/              ← Endpoints del backend
├── components/
│   ├── admin/            ← Componentes del panel admin
│   ├── cart/             ← Carrito lateral
│   ├── layout/           ← Header, footer
│   └── products/         ← Grilla y cards de productos
├── context/
│   └── CartContext.tsx   ← Estado global del carrito
├── lib/
│   ├── auth.ts           ← Configuración NextAuth
│   ├── cloudinary.ts     ← Upload de imágenes
│   ├── prisma.ts         ← Cliente de base de datos
│   ├── promos.ts         ← Lógica de descuentos
│   ├── sheets.ts         ← Integración Google Sheets
│   └── whatsapp.ts       ← Generación de mensajes WhatsApp
└── types/                ← TypeScript types compartidos
```
