import Link from "next/link";
import { FiClock } from "react-icons/fi";

export default function CheckoutPendingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FiClock className="w-10 h-10 text-yellow-600" />
        </div>
        <h1 className="font-heading text-3xl font-bold text-primary mb-3">
          Pago en proceso
        </h1>
        <p className="text-gray-500 mb-6">
          Tu pago está siendo procesado. Te avisamos por WhatsApp cuando se confirme.
        </p>
        <Link href="/" className="btn-primary inline-block">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
