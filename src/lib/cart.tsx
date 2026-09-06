import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getProduct, products } from "@/lib/rangsa-data";
import { trackPixel } from "@/lib/pixel";

export type CartLine = { slug: string; qty: number };

const STORAGE_KEY = "rangsa.cart.v1";

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (slug: string, qty?: number) => { ok: boolean; message: string };
  remove: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStored(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (l): l is CartLine =>
          !!l && typeof l === "object" && typeof (l as CartLine).slug === "string",
      )
      .filter((l) => products.some((p) => p.slug === l.slug))
      .map((l) => ({ slug: l.slug, qty: Math.min(Math.max(Number(l.qty) || 1, 1), 99) }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setLines(readStored());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* storage unavailable — cart stays in memory for this visit */
    }
  }, [lines, hydrated]);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((sum, l) => {
      const p = getProduct(l.slug);
      return p ? sum + p.price * l.qty : sum;
    }, 0);

    return {
      lines,
      count,
      subtotal,
      open,
      setOpen,
      add: (slug, qty = 1) => {
        const product = getProduct(slug);
        if (!product) {
          return { ok: false, message: "This kit is currently unavailable." };
        }
        setLines((prev) => {
          const existing = prev.find((l) => l.slug === slug);
          if (existing) {
            return prev.map((l) =>
              l.slug === slug ? { ...l, qty: Math.min(l.qty + qty, 99) } : l,
            );
          }
          return [...prev, { slug, qty: Math.min(Math.max(qty, 1), 99) }];
        });
        trackPixel("AddToCart", {
          content_ids: [product.slug],
          content_name: product.name,
          content_type: "product",
          contents: [{ id: product.slug, quantity: qty, item_price: product.price }],
          value: product.price * qty,
          currency: "INR",
        });
        return { ok: true, message: `${product.name} added to your cart.` };
      },
      remove: (slug) => setLines((prev) => prev.filter((l) => l.slug !== slug)),
      setQty: (slug, qty) =>
        setLines((prev) =>
          qty <= 0
            ? prev.filter((l) => l.slug !== slug)
            : prev.map((l) => (l.slug === slug ? { ...l, qty: Math.min(qty, 99) } : l)),
        ),
      clear: () => setLines([]),
    };
  }, [lines, open]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
