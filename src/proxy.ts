import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

// Protege todas las rutas /admin/* — redirige al login si no hay sesión
export async function proxy(req: NextRequest) {
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token) {
    const loginUrl = new URL("/admin/login", req.url);
    loginUrl.searchParams.set("callbackUrl", req.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Protege /admin y todo /admin/* EXCEPTO /admin/login
  matcher: ["/admin", "/admin/((?!login)(?!$).+)"],
};
