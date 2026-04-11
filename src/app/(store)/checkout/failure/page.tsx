import Link from "next/link";
import { FiAlertCircle } from "react-icons/fi";

export default function CheckoutFailurePage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FiAlertCircle className="w-10 h-10 text-accent" />
        </div>
        <h1 className="font-heading text-3xl font-bold text-primary mb-3">
          Pago no procesado
        </h1>
        <p className="text-gray-500 mb-6">
          Hubo un problema con el pago. Podés intentar nuevamente o elegir otro método.
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="/checkout" className="btn-primary inline-block">
            Intentar de nuevo
          </Link>
          <a
            href="https://wa.me/5491140721819"
            target="_blank"
            rel="noreferrer"
            className="btn-outline inline-block"
          >
            Contactar por WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
