import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { trackPixel } from "@/lib/pixel";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart-context";
import { BOGO_LABEL, getForm, getProduct, inr } from "@/lib/rangsa-data";
import { openRazorpayCheckout } from "@/lib/razorpay-checkout";
import { createRazorpayOrder, verifyRazorpayPayment } from "@/lib/razorpay.functions";
import { createShipmentForMyOrder } from "@/lib/shipping.functions";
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

type Shipping = {
  fullName: string;
  phone: string;
  email: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
};

const emptyShipping: Shipping = {
  fullName: "",
  phone: "",
  email: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
};

function validateShipping(s: Shipping): Partial<Record<keyof Shipping, string>> {
  const errors: Partial<Record<keyof Shipping, string>> = {};
  const phone = s.phone.replace(/[\s-]/g, "");

  if (s.fullName.trim().length < 2) errors.fullName = "Please enter your full name.";
  else if (s.fullName.trim().length > 100) errors.fullName = "Name is too long.";

  if (!/^(\+91)?[6-9]\d{9}$/.test(phone))
    errors.phone = "Enter a valid 10-digit Indian mobile number.";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.email.trim()))
    errors.email = "Enter a valid email address.";

  if (s.address1.trim().length < 5) errors.address1 = "Please enter your house / street address.";
  else if (s.address1.trim().length > 200) errors.address1 = "Address is too long.";

  if (s.address2.trim().length > 200) errors.address2 = "Address is too long.";

  if (s.city.trim().length < 2) errors.city = "Please enter your city.";
  if (s.state.trim().length < 2) errors.state = "Please enter your state.";
  if (!/^[1-9]\d{5}$/.test(s.pincode.trim())) errors.pincode = "Enter a valid 6-digit PIN code.";
  if (s.country.trim().length < 2) errors.country = "Please enter your country.";

  return errors;
}

const fieldClass =
  "mt-2 w-full border border-border bg-background px-4 py-3 text-sm font-light text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-gold";
const labelClass = "text-[0.6rem] uppercase tracking-[0.24em] text-muted-foreground";

function Field({
  id,
  label,
  value,
  onChange,
  error,
  className = "",
  type = "text",
  ...rest
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | undefined;
  className?: string | undefined;
  type?: string | undefined;
  autoComplete?: string | undefined;
  inputMode?: "tel" | "numeric" | "text" | undefined;
  placeholder?: string | undefined;
}) {
  return (
    <div className={className}>
      <label className={labelClass} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        className={`${fieldClass} ${error ? "border-terracotta" : ""}`}
        {...rest}
      />
      {error && <p className="mt-2 text-xs font-light text-terracotta">{error}</p>}
    </div>
  );
}

function Checkout() {
  const { lines, subtotal, discount, clear } = useCart();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<false | "online" | "cod">(false);
  const [method, setMethod] = useState<"online" | "cod">("online");
  const [placedTotal, setPlacedTotal] = useState(0);
  const [ship, setShip] = useState<Shipping>(emptyShipping);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof Shipping, string>>>({});
  const createOrder = useServerFn(createRazorpayOrder);
  const verifyPayment = useServerFn(verifyRazorpayPayment);
  const requestShipment = useServerFn(createShipmentForMyOrder);

  // Fulfilment must never block or fail the customer's confirmation.
  const queueShipment = async (orderId: string) => {
    try {
      await requestShipment({ data: { orderId } });
    } catch {
      /* handled server-side; admin can retry from the shipping page */
    }
  };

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
      value: subtotal - discount,
      currency: "INR",
    });
  }, [lines, subtotal, discount]);

  // Prefill from the signed-in account, without overwriting anything typed.
  useEffect(() => {
    if (!user) return;
    const fullName = (user.user_metadata as { full_name?: string })?.full_name ?? "";
    setShip((prev) => ({
      ...prev,
      email: prev.email || user.email || "",
      fullName: prev.fullName || fullName,
    }));
  }, [user]);

  const payable = subtotal - discount;
  const shipping = lines.length === 0 || payable >= FREE_SHIPPING_OVER ? 0 : SHIPPING_INR;
  const total = payable + shipping;

  const setField = (key: keyof Shipping) => (value: string) => {
    setShip((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  async function placeOrder() {
    setError("");

    const errors = validateShipping(ship);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError("Please complete your delivery address before paying.");
      document.getElementById("shipping-details")?.scrollIntoView({ behavior: "smooth" });
      return;
    }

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
          discount_inr: discount,
          shipping_inr: shipping,
          total_inr: total,
          shipping_name: ship.fullName.trim(),
          shipping_phone: ship.phone.replace(/[\s-]/g, ""),
          shipping_email: ship.email.trim(),
          shipping_address1: ship.address1.trim(),
          shipping_address2: ship.address2.trim() || null,
          shipping_city: ship.city.trim(),
          shipping_state: ship.state.trim(),
          shipping_pincode: ship.pincode.trim(),
          shipping_country: ship.country.trim(),
          payment_method: method,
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

      if (method === "cod") {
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
        void queueShipment(order.id);
        setPlacedTotal(total);
        setPlaced("cod");
        setBusy(false);
        return;
      }

      const rzp = await createOrder({ data: { orderId: order.id } });

      await openRazorpayCheckout({
        keyId: rzp.key_id,
        orderId: rzp.order_id,
        amount: rzp.amount,
        currency: rzp.currency,
        name: "RangSa",
        description: "DIY Indian art kits",
        prefill: {
          email: ship.email.trim() || user?.email || undefined,
          name: ship.fullName.trim() || undefined,
          contact: ship.phone.replace(/[\s-]/g, "") || undefined,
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
            void queueShipment(order.id);
            setPlaced("online");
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
      setError(
        method === "cod"
          ? "We couldn't place your order just now. Please try again in a moment."
          : "We couldn't start your payment just now. Please try again in a moment.",
      );
      setBusy(false);
    }
  }

  if (placed) {
    return (
      <div className="page-top pb-8">
        <div className="container-page">
          <Reveal className="max-w-xl">
            <p className="eyebrow">{placed === "cod" ? "Order Confirmed" : "Payment Received"}</p>
            <h1 className="display-lg mt-4">Thank you — your kit is on its way.</h1>
            <VineRule className="mt-6 h-4 w-32 text-gold" />
            <p className="body-lede mt-6">
              {placed === "cod"
                ? `Your Cash on Delivery order is saved to your account. Please keep ${inr(placedTotal)} ready in cash when your kit is delivered — we'll be in touch with dispatch details soon.`
                : "Your payment is confirmed and your order is saved to your account. We'll be in touch with dispatch details soon."}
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
                          Qty {l.qty} · <span className="line-through">{inr(p.mrp)}</span>{" "}
                          <span className="text-maroon">{inr(p.price)}</span> each
                        </p>
                      </div>
                      <span className="font-display text-lg text-maroon">
                        {inr(p.price * l.qty)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div id="shipping-details" className="mt-14 border-t border-border pt-6">
                <p className="eyebrow">Delivery Details</p>
                <p className="body-note mt-3 max-w-md">
                  We need a complete address before your kit can be dispatched. Fields marked * are
                  required.
                </p>

                <div className="mt-7 grid gap-5 sm:grid-cols-2">
                  <Field
                    id="ship-name"
                    label="Full Name *"
                    value={ship.fullName}
                    onChange={setField("fullName")}
                    error={fieldErrors.fullName}
                    autoComplete="name"
                    placeholder="Your full name"
                  />
                  <Field
                    id="ship-phone"
                    label="Phone Number *"
                    value={ship.phone}
                    onChange={setField("phone")}
                    error={fieldErrors.phone}
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="10-digit mobile number"
                  />
                  <Field
                    id="ship-email"
                    label="Email Address *"
                    value={ship.email}
                    onChange={setField("email")}
                    error={fieldErrors.email}
                    autoComplete="email"
                    type="email"
                    placeholder="you@example.com"
                    className="sm:col-span-2"
                  />
                  <Field
                    id="ship-address1"
                    label="Address Line 1 *"
                    value={ship.address1}
                    onChange={setField("address1")}
                    error={fieldErrors.address1}
                    autoComplete="address-line1"
                    placeholder="House / flat, street"
                    className="sm:col-span-2"
                  />
                  <Field
                    id="ship-address2"
                    label="Address Line 2 (optional)"
                    value={ship.address2}
                    onChange={setField("address2")}
                    error={fieldErrors.address2}
                    autoComplete="address-line2"
                    placeholder="Landmark, area"
                    className="sm:col-span-2"
                  />
                  <Field
                    id="ship-city"
                    label="City *"
                    value={ship.city}
                    onChange={setField("city")}
                    error={fieldErrors.city}
                    autoComplete="address-level2"
                    placeholder="City"
                  />
                  <Field
                    id="ship-state"
                    label="State *"
                    value={ship.state}
                    onChange={setField("state")}
                    error={fieldErrors.state}
                    autoComplete="address-level1"
                    placeholder="State"
                  />
                  <Field
                    id="ship-pincode"
                    label="PIN Code *"
                    value={ship.pincode}
                    onChange={setField("pincode")}
                    error={fieldErrors.pincode}
                    autoComplete="postal-code"
                    inputMode="numeric"
                    placeholder="6-digit PIN code"
                  />
                  <Field
                    id="ship-country"
                    label="Country *"
                    value={ship.country}
                    onChange={setField("country")}
                    error={fieldErrors.country}
                    autoComplete="country-name"
                    placeholder="India"
                  />
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="border-t border-border pt-6">
                <p className="eyebrow">Summary</p>
                <dl className="mt-5 space-y-3 text-sm font-light">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd className="text-foreground/85">{inr(subtotal)}</dd>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-forest">{BOGO_LABEL} — limited offer</dt>
                      <dd className="text-forest">−{inr(discount)}</dd>
                    </div>
                  )}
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

                <fieldset className="mt-8 border-t border-border pt-6">
                  <legend className="sr-only">Payment method</legend>
                  <p className="eyebrow">Payment Method</p>
                  <div className="mt-4 space-y-3">
                    {(
                      [
                        {
                          value: "online" as const,
                          label: "Online Payment",
                          note: "Cards, UPI, netbanking — secured by Razorpay.",
                        },
                        {
                          value: "cod" as const,
                          label: "Cash on Delivery",
                          note: "Pay in cash when your kit is delivered.",
                        },
                      ]
                    ).map((option) => (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer gap-3 border px-4 py-3 transition-colors ${
                          method === option.value
                            ? "border-gold bg-maroon/[0.04]"
                            : "border-border hover:border-gold/60"
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment-method"
                          value={option.value}
                          checked={method === option.value}
                          onChange={() => setMethod(option.value)}
                          className="mt-1 accent-maroon"
                        />
                        <span>
                          <span className="block text-[0.62rem] uppercase tracking-[0.22em] text-maroon">
                            {option.label}
                          </span>
                          <span className="mt-1 block text-sm font-light text-muted-foreground">
                            {option.note}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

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
                    {busy
                      ? method === "cod"
                        ? "Placing your order…"
                        : "Opening secure payment…"
                      : method === "cod"
                        ? `Place COD order · ${inr(total)}`
                        : `Pay ${inr(total)} securely`}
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
                  RangSa is currently accepting pre-orders. Cash on Delivery is available, and
                  online payments are processed securely by Razorpay.
                </p>
                <p className="body-note mt-3">
                  Returns and exchanges are not available for RangSa art kits — all purchases are
                  final. Read our{" "}
                  <Link
                    to="/terms"
                    className="border-b border-gold/50 text-maroon transition-colors hover:border-maroon"
                  >
                    Terms &amp; Conditions
                  </Link>
                  .
                </p>
              </div>
            </Reveal>
          </div>
        )}
      </div>
    </div>
  );
}
