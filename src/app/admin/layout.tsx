// Layout raíz de /admin — solo pasa children.
// El proxy (proxy.ts) maneja la autenticación.
// El sidebar está en (protected)/layout.tsx
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
