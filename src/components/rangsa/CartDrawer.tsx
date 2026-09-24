import { Link } from "@tanstack/react-router";
import { Minus, Plus, X } from "lucide-react";
import { useEffect } from "react";
import { useCart } from "@/lib/cart-context";
import { BOGO_LABEL, getForm, getProduct, inr } from "@/lib/rangsa-data";

export function CartDrawer() {
  const { open, setOpen, lines, subtotal, discount, count, setQty, remove } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-[60] transition-opacity duration-500 ${
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <button
        type="button"
        aria-label="Close cart"
        onClick={() => setOpen(false)}
        className="absolute inset-0 h-full w-full bg-foreground/25 backdrop-blur-[2px]"
      />

      <aside
        role="dialog"
        aria-label="Your cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-border/70 bg-background shadow-[var(--shadow-haveli)] transition-transform duration-500 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b border-border/70 px-6 py-5">
          <div>
            <p className="eyebrow">Your Cart</p>
            <p className="mt-1 text-[0.6rem] uppercase tracking-[0.24em] text-muted-foreground">
              {count} {count === 1 ? "item" : "items"}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setOpen(false)}
            className="grid h-10 w-10 place-items-center text-maroon"
          >
            <X className="h-5 w-5" strokeWidth={1.2} />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
            <p className="font-display text-2xl leading-snug text-maroon">
              Your cart is waiting for something beautiful.
            </p>
            <Link to="/shop" onClick={() => setOpen(false)} className="btn-royal">
              Explore Art Kits
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border/70 overflow-y-auto px-6">
              {lines.map((line) => {
                const product = getProduct(line.slug);
                if (!product) return null;
                const form = getForm(product.form);
                return (
                  <li key={line.slug} className="flex gap-4 py-5">
                    <Link
                      to="/product/$slug"
                      params={{ slug: product.slug }}
                      onClick={() => setOpen(false)}
                      className="shrink-0 border border-border/70"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        width={200}
                        height={250}
                        loading="lazy"
                        className="h-24 w-20 object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.55rem] uppercase tracking-[0.26em] text-muted-foreground">
                        {form?.name}
                      </p>
                      <Link
                        to="/product/$slug"
                        params={{ slug: product.slug }}
                        onClick={() => setOpen(false)}
                        className="mt-1 block font-display text-xl leading-tight text-maroon"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1 text-sm font-light text-muted-foreground">
                        <span className="line-through">{inr(product.mrp)}</span>{" "}
                        <span className="text-maroon">{inr(product.price)}</span> each
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-4">
                        <div className="flex items-center border border-border/70">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${product.name}`}
                            onClick={() => setQty(line.slug, line.qty - 1)}
                            className="grid h-8 w-8 place-items-center text-maroon"
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={1.4} />
                          </button>
                          <span className="min-w-8 text-center font-display text-lg text-maroon">
                            {line.qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${product.name}`}
                            onClick={() => setQty(line.slug, line.qty + 1)}
                            className="grid h-8 w-8 place-items-center text-maroon"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.4} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(line.slug)}
                          className="text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-maroon"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <span className="shrink-0 font-display text-lg text-maroon">
                      {inr(product.price * line.qty)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <footer className="border-t border-border/70 px-6 py-6">
              <div className="flex items-baseline justify-between">
                <span className="text-[0.6rem] uppercase tracking-[0.24em] text-muted-foreground">
                  Subtotal
                </span>
                <span className="font-display text-2xl text-maroon">{inr(subtotal)}</span>
              </div>
              {discount > 0 && (
                <>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-[0.6rem] uppercase tracking-[0.24em] text-forest">
                      {BOGO_LABEL}
                    </span>
                    <span className="font-display text-lg text-forest">−{inr(discount)}</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between border-t border-border/70 pt-2">
                    <span className="text-[0.6rem] uppercase tracking-[0.24em] text-muted-foreground">
                      To pay
                    </span>
                    <span className="font-display text-2xl text-maroon">
                      {inr(subtotal - discount)}
                    </span>
                  </div>
                </>
              )}
              <p className="body-note mt-2">Shipping calculated at checkout.</p>
              <Link
                to="/checkout"
                onClick={() => setOpen(false)}
                className="btn-royal mt-5 w-full text-center"
              >
                Proceed to Checkout
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
