// Tipos compartidos del proyecto JVEGUI

export type ProductSize = "chica" | "mediana" | "grande" | "unico";

export interface ProductPrices {
  chica?: number;
  mediana?: number;
  grande?: number;
  unico?: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  prices: ProductPrices;
  section?: string | null;
  options?: string[];
  imageUrl: string | null;
  available: boolean;
  sortOrder?: number;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  size: ProductSize;
  qty: number;
  unitPrice: number;
}

export interface PromoCondition {
  type: "quantity" | "combo";
  minQty?: number;
  productId?: string;
  category?: string;
}

export interface PromoDiscount {
  type: "percent" | "fixed" | "fixed_total";
  value: number;
}

export interface Promo {
  id: string;
  name: string;
  description: string;
  condition: PromoCondition;
  discount: PromoDiscount;
  active: boolean;
}

export type DeliveryType = "DELIVERY" | "PICKUP";
export type PaymentMethod = "MERCADOPAGO" | "CASH" | "TRANSFER";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED";
export type OrderStatus = "PENDING" | "PREPARING" | "DELIVERED" | "CANCELLED";

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  total: number;
  deliveryType: DeliveryType;
  address?: string | null;
  preferredTime?: string | null;
  notes?: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  mpPaymentId?: string | null;
  createdAt: string;
}

export interface CheckoutFormData {
  customerName: string;
  phone: string;
  deliveryType: DeliveryType;
  address: string;
  preferredTime: string;
  paymentMethod: PaymentMethod;
  notes: string;
}
