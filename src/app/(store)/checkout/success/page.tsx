import Link from "next/link";
import { FiCheck } from "react-icons/fi";

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FiCheck className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="font-heading text-3xl font-bold text-primary mb-3">
          ¡Pedido confirmado!
        </h1>
        <p className="text-gray-500 mb-2">
          Recibimos tu pedido. Lo estamos preparando con mucho cariño.
        </p>
        <p className="text-gray-500 mb-8 text-sm">
          Nos ponemos en contacto por WhatsApp para coordinar la entrega.
        </p>
        <Link href="/" className="btn-primary inline-block">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
