import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { trackPixel } from "@/lib/pixel";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { getForm, getProduct, inr } from "@/lib/rangsa-data";
import { openRazorpayCheckout } from "@/lib/razorpay-checkout";
import { createRazorpayOrder, verifyRazorpayPayment } from "@/lib/razorpay.functions";
import { Reveal } from "@/components/rangsa/Reveal";
import { VineRule } from "@/components/rangsa/Motifs";

const title = "Checkout — RangSa Art Kits";
const description =
  "Review your RangSa art kits and confirm your order of handcrafted DIY Indian art experiences.";

const SHIPPING_INR = 99;
const FREE_SHIPPING_OVER = 2500;

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

function Checkout() {
  const { lines, subtotal, clear } = useCart();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(false);
  const createOrder = useServerFn(createRazorpayOrder);
  const verifyPayment = useServerFn(verifyRazorpayPayment);

  const initiated = useRef(false);

  useEffect(() => {
    if (initiated.current || lines.length === 0) return;
    initiated.current = true;
    trackPixel("InitiateCheckout", {
      content_ids: lines.map((l) => l.slug),
      content_type: "product",
      contents: lines.map((l) => ({
        id: l.slug,
        quantity: l.qty,
        item_price: getProduct(l.slug)?.price,
      })),
      num_items: lines.reduce((n, l) => n + l.qty, 0),
      value: subtotal,
      currency: "INR",
    });
  }, [lines, subtotal]);

  const shipping = lines.length === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_INR;
  const total = subtotal + shipping;

  async function placeOrder() {
    setError("");
    setBusy(true);
    try {
      const { data: dbProducts, error: pErr } = await supabase
        .from("products")
        .select("id, slug, price_inr")
        .in(
          "slug",
          lines.map((l) => l.slug),
        );
      if (pErr) throw pErr;

      const { data: order, error: oErr } = await supabase
        .from("orders")
        .insert({
          user_id: user!.id,
          status: "pending",
          subtotal_inr: subtotal,
          shipping_inr: shipping,
          total_inr: total,
        })
        .select("id")
        .single();
      if (oErr) throw oErr;

      const items = lines.flatMap((l) => {
        const dbp = dbProducts?.find((p) => p.slug === l.slug);
        const local = getProduct(l.slug);
        if (!dbp || !local) return [];
        return [
          {
            order_id: order.id,
            product_id: dbp.id,
            quantity: l.qty,
            unit_price_inr: local.price,
          },
        ];
      });

      const { error: iErr } = await supabase.from("order_items").insert(items);
      if (iErr) throw iErr;

      const rzp = await createOrder({ data: { orderId: order.id } });

      await openRazorpayCheckout({
        keyId: rzp.key_id,
        orderId: rzp.order_id,
        amount: rzp.amount,
        currency: rzp.currency,
        name: "RangSa",
        description: "DIY Indian art kits",
        prefill: {
          email: user?.email ?? undefined,
          name: (user?.user_metadata as { full_name?: string })?.full_name ?? undefined,
        },
        onSuccess: async (response) => {
          try {
            const result = await verifyPayment({
              data: {
                orderId: order.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              },
            });
            if (!result.verified) {
              setError(
                "We couldn't verify this payment. Please contact us before trying again — no order has been confirmed.",
              );
              return;
            }

            trackPixel(
              "Purchase",
              {
                content_ids: lines.map((l) => l.slug),
                content_type: "product",
                contents: lines.map((l) => ({
                  id: l.slug,
                  quantity: l.qty,
                  item_price: getProduct(l.slug)?.price,
                })),
                num_items: lines.reduce((n, l) => n + l.qty, 0),
                value: total,
                currency: "INR",
              },
              order.id,
            );

            clear();
            setPlaced(true);
          } catch {
            setError("Your payment went through but we couldn't confirm it. Please contact us.");
          } finally {
            setBusy(false);
          }
        },
        onDismiss: () => {
          setError("Payment was cancelled. Your cart is still here whenever you're ready.");
          setBusy(false);
        },
        onFailed: (message) => {
          setError(message);
          setBusy(false);
        },
      });
    } catch {
      setError("We couldn't start your payment just now. Please try again in a moment.");
      setBusy(false);
    }
  }

  if (placed) {
    return (
      <div className="page-top pb-8">
        <div className="container-page">
          <Reveal className="max-w-xl">
            <p className="eyebrow">Order Received</p>
            <h1 className="display-lg mt-4">Thank you — your kit is on its way.</h1>
            <VineRule className="mt-6 h-4 w-32 text-gold" />
            <p className="body-lede mt-6">
              We've noted your order and you'll find it in your account. Payments are coming soon —
              our team will reach out to complete your order.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/account" className="btn-royal">
                View my orders
              </Link>
              <Link to="/shop" className="btn-outline-gold">
                Keep exploring
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    );
  }

  return (
    <div className="page-top pb-8">
      <div className="container-page">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">Checkout</p>
          <h1 className="display-lg mt-4">Review your creation kit</h1>
          <VineRule className="mt-6 h-4 w-32 text-gold" />
        </Reveal>

        {lines.length === 0 ? (
          <Reveal className="mt-12 max-w-xl">
            <p className="body-lede">Your cart is empty.</p>
            <Link to="/shop" className="btn-royal mt-7">
              Explore Art Kits
            </Link>
          </Reveal>
        ) : (
          <div className="mt-12 grid gap-14 lg:grid-cols-[1.2fr_0.8fr]">
            <Reveal>
              <ul className="divide-y divide-border border-y border-border">
                {lines.map((l) => {
                  const p = getProduct(l.slug);
                  if (!p) return null;
                  const form = getForm(p.form);
                  return (
                    <li key={l.slug} className="flex items-center gap-5 py-5">
                      <img
                        src={p.image}
                        alt={p.name}
                        width={200}
                        height={250}
                        loading="lazy"
                        className="h-24 w-20 shrink-0 border border-border/70 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[0.55rem] uppercase tracking-[0.26em] text-muted-foreground">
                          {form?.name}
                        </p>
                        <p className="mt-1 font-display text-xl leading-tight text-maroon">
                          {p.name}
                        </p>
                        <p className="mt-1 text-sm font-light text-muted-foreground">
                          Qty {l.qty} · {inr(p.price)} each
                        </p>
                      </div>
                      <span className="font-display text-lg text-maroon">
                        {inr(p.price * l.qty)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Reveal>

            <Reveal delay={120}>
              <div className="border-t border-border pt-6">
                <p className="eyebrow">Summary</p>
                <dl className="mt-5 space-y-3 text-sm font-light">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd className="text-foreground/85">{inr(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Shipping</dt>
                    <dd className="text-foreground/85">
                      {shipping === 0 ? "Complimentary" : inr(shipping)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-border pt-4">
                    <dt className="text-[0.6rem] uppercase tracking-[0.24em] text-muted-foreground">
                      Total
                    </dt>
                    <dd className="font-display text-2xl text-maroon">{inr(total)}</dd>
                  </div>
                </dl>

                {error && (
                  <p className="mt-6 border-l-2 border-terracotta pl-4 text-sm font-light text-terracotta">
                    {error}
                  </p>
                )}

                {loading ? (
                  <p className="body-note mt-7">One moment…</p>
                ) : user ? (
                  <button
                    type="button"
                    onClick={placeOrder}
                    disabled={busy}
                    className="btn-royal mt-7 w-full disabled:opacity-60"
                  >
                    {busy ? "Placing your order…" : "Place order"}
                  </button>
                ) : (
                  <div className="mt-7">
                    <p className="body-note">
                      Please sign in so we can save this order to your account.
                    </p>
                    <Link to="/auth" className="btn-royal mt-5 w-full text-center">
                      Sign in to continue
                    </Link>
                  </div>
                )}
                <p className="body-note mt-4">
                  RangSa is currently accepting pre-orders. Orders are prepaid only — cash on
                  delivery is not available. Online payments are coming soon, and we'll confirm your
                  pre-order personally.
                </p>
              </div>
            </Reveal>
          </div>
        )}
      </div>
    </div>
  );
}
