"use client";

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
} from "react";
import { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
}

type CartAction =
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: { key: string } }
  | { type: "UPDATE_QTY"; payload: { key: string; qty: number } }
  | { type: "CLEAR" }
  | { type: "TOGGLE_CART" }
  | { type: "OPEN_CART" }
  | { type: "CLOSE_CART" }
  | { type: "HYDRATE"; payload: CartItem[] };

// Identifica una línea del carrito. El nombre entra en la clave porque lleva la línea,
// la variante o el contenido del pack: dos packs armados distinto son dos líneas.
export function cartLineKey(i: Pick<CartItem, "productId" | "size" | "name">): string {
  return `${i.productId}|${i.size}|${i.name}`;
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "HYDRATE":
      return { ...state, items: action.payload };

    case "ADD_ITEM": {
      const key = cartLineKey(action.payload);
      const existing = state.items.find((i) => cartLineKey(i) === key);
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            cartLineKey(i) === key
              ? { ...i, qty: i.qty + action.payload.qty }
              : i
          ),
        };
      }
      return { ...state, items: [...state.items, action.payload] };
    }

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((i) => cartLineKey(i) !== action.payload.key),
      };

    case "UPDATE_QTY":
      if (action.payload.qty <= 0) {
        return {
          ...state,
          items: state.items.filter((i) => cartLineKey(i) !== action.payload.key),
        };
      }
      return {
        ...state,
        items: state.items.map((i) =>
          cartLineKey(i) === action.payload.key
            ? { ...i, qty: action.payload.qty }
            : i
        ),
      };

    case "CLEAR":
      return { ...state, items: [] };

    case "TOGGLE_CART":
      return { ...state, isOpen: !state.isOpen };
    case "OPEN_CART":
      return { ...state, isOpen: true };
    case "CLOSE_CART":
      return { ...state, isOpen: false };

    default:
      return state;
  }
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (key: string) => void;
  updateQty: (key: string, qty: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  totalItems: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [], isOpen: false });

  // Hidratar desde localStorage en el cliente
  useEffect(() => {
    const stored = localStorage.getItem("jvegui-cart");
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as CartItem[];
        dispatch({ type: "HYDRATE", payload: parsed });
      } catch {}
    }
  }, []);

  // Persistir en localStorage cuando cambia el carrito
  useEffect(() => {
    localStorage.setItem("jvegui-cart", JSON.stringify(state.items));
  }, [state.items]);

  const totalItems = state.items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        isOpen: state.isOpen,
        addItem: (item) => dispatch({ type: "ADD_ITEM", payload: item }),
        removeItem: (key) => dispatch({ type: "REMOVE_ITEM", payload: { key } }),
        updateQty: (key, qty) => dispatch({ type: "UPDATE_QTY", payload: { key, qty } }),
        clearCart: () => dispatch({ type: "CLEAR" }),
        toggleCart: () => dispatch({ type: "TOGGLE_CART" }),
        openCart: () => dispatch({ type: "OPEN_CART" }),
        closeCart: () => dispatch({ type: "CLOSE_CART" }),
        totalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
