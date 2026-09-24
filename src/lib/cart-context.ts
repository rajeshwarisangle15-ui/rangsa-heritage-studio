import { createContext, useContext } from "react";

export type CartLine = { slug: string; qty: number };

export type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  /** Buy 1 Get 1 Free savings — the cheapest kit in every pair is free. */
  discount: number;
  open: boolean;
  setOpen: (value: boolean) => void;
  add: (slug: string, qty?: number) => { ok: boolean; message: string };
  remove: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
};

export const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}