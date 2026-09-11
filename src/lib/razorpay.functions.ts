import { createServerFn } from "@tanstack/react-start";
import { createHmac, timingSafeEqual } from "crypto";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const RAZORPAY_API = "https://api.razorpay.com/v1";

function credentials() {
  const keyId = process.env["RAZORPAY_KEY_ID"];
  const keySecret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keyId || !keySecret) {
    throw new Error("Razorpay is not configured.");
  }
  return { keyId, keySecret };
}

function basicAuth() {
  const { keyId, keySecret } = credentials();
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
}

/**
 * Creates a Razorpay order for an existing RangSa order. The amount is read
 * from the database, never from the browser.
 */
export const createRazorpayOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { orderId: string }) => {
    if (!input || typeof input.orderId !== "string" || input.orderId.length < 10) {
      throw new Error("A valid order is required.");
    }
    return { orderId: input.orderId };
  })
  .handler(async ({ data, context }) => {
    const { keyId } = credentials();

    // Ownership is enforced by RLS on this read.
    const { data: order, error } = await context.supabase
      .from("orders")
      .select("id, total_inr, status")
      .eq("id", data.orderId)
      .maybeSingle();
    if (error) throw new Error("We couldn't read your order.");
    if (!order) throw new Error("Order not found.");
    if (order.status === "paid") throw new Error("This order is already paid.");

    const amount = Math.round(Number(order.total_inr) * 100);
    if (!Number.isFinite(amount) || amount < 100) {
      throw new Error("Order amount is too low to process.");
    }

    const response = await fetch(`${RAZORPAY_API}/orders`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: basicAuth(),
      },
      body: JSON.stringify({
        amount,
        currency: "INR",
        receipt: `rangsa_${order.id}`,
        notes: { order_id: order.id },
      }),
    });

    if (response.status === 401) throw new Error("Payment gateway rejected our credentials.");
    if (!response.ok) {
      console.error("Razorpay order creation failed", response.status, await response.text());
      throw new Error("The payment gateway is unavailable right now.");
    }

    const created = (await response.json()) as { id: string; amount: number; currency: string };

    // Customers cannot update their own orders (by design), so this reference
    // is written with trusted server-side access after ownership was verified.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: refErr } = await supabaseAdmin
      .from("orders")
      .update({ razorpay_order_id: created.id })
      .eq("id", order.id)
      .eq("user_id", context.userId);
    if (refErr) {
      console.error("Failed to persist razorpay_order_id", refErr);
      throw new Error("We couldn't start your payment just now. Please try again.");
    }

    return {
      key_id: keyId,
      order_id: created.id,
      amount: created.amount,
      currency: created.currency,
    };
  });

/** Verifies the Razorpay signature server-side and marks the order paid. */
export const verifyRazorpayPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      orderId: string;
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    }) => {
      const required = ["orderId", "razorpayOrderId", "razorpayPaymentId", "razorpaySignature"];
      for (const key of required) {
        if (typeof (input as Record<string, unknown>)?.[key] !== "string") {
          throw new Error("Missing payment details.");
        }
      }
      return input;
    },
  )
  .handler(async ({ data, context }) => {
    const { keySecret } = credentials();

    // Ownership check (RLS-scoped read).
    const { data: order, error } = await context.supabase
      .from("orders")
      .select("id, status, razorpay_order_id, razorpay_payment_id")
      .eq("id", data.orderId)
      .maybeSingle();
    if (error || !order) throw new Error("Order not found.");

    // Idempotent: a webhook may already have confirmed this payment.
    if (order.status === "paid") {
      return { verified: true as const };
    }

    const expected = createHmac("sha256", keySecret)
      .update(`${data.razorpayOrderId}|${data.razorpayPaymentId}`)
      .digest("hex");
    const given = Buffer.from(data.razorpaySignature, "utf8");
    const mine = Buffer.from(expected, "utf8");
    const signatureValid = given.length === mine.length && timingSafeEqual(given, mine);

    // The stored reference is the primary link, but fall back to asking
    // Razorpay directly so a missing/stale reference can't reject a real payment.
    let referenceMatches = order.razorpay_order_id === data.razorpayOrderId;
    let captured = false;

    const payment = await fetchRazorpayPayment(data.razorpayPaymentId);
    if (payment) {
      captured = payment.status === "captured" || payment.status === "authorized";
      if (payment.order_id === data.razorpayOrderId) {
        // Trust Razorpay's own linkage, plus the receipt/notes back-reference.
        if (!referenceMatches && payment.notes?.["order_id"] === order.id) referenceMatches = true;
      } else {
        referenceMatches = false;
      }
    }

    if (!signatureValid || !referenceMatches || !captured) {
      console.error("Razorpay verification rejected", {
        orderId: order.id,
        signatureValid,
        referenceMatches,
        captured,
      });
      return { verified: false as const };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: uErr } = await supabaseAdmin
      .from("orders")
      .update({
        status: "paid",
        razorpay_order_id: data.razorpayOrderId,
        razorpay_payment_id: data.razorpayPaymentId,
        paid_at: new Date().toISOString(),
      })
      .eq("id", order.id)
      .eq("user_id", context.userId)
      .neq("status", "paid");
    if (uErr) throw new Error("We couldn't confirm your payment.");

    return { verified: true as const };
  });

type RazorpayPayment = {
  id: string;
  status: string;
  order_id: string | null;
  amount: number;
  notes?: Record<string, string> | undefined;
};

async function fetchRazorpayPayment(paymentId: string): Promise<RazorpayPayment | null> {
  try {
    const res = await fetch(`${RAZORPAY_API}/payments/${encodeURIComponent(paymentId)}`, {
      headers: { authorization: basicAuth() },
    });
    if (!res.ok) {
      console.error("Razorpay payment lookup failed", paymentId, res.status);
      return null;
    }
    return (await res.json()) as RazorpayPayment;
  } catch (err) {
    console.error("Razorpay payment lookup errored", err);
    return null;
  }
}
