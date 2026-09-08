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
    const { keyId, keySecret } = credentials();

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
        authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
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

    await context.supabase
      .from("orders")
      .update({ razorpay_order_id: created.id })
      .eq("id", order.id);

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

    const expected = createHmac("sha256", keySecret)
      .update(`${data.razorpayOrderId}|${data.razorpayPaymentId}`)
      .digest("hex");

    const given = Buffer.from(data.razorpaySignature, "utf8");
    const mine = Buffer.from(expected, "utf8");
    const valid = given.length === mine.length && timingSafeEqual(given, mine);
    if (!valid) {
      return { verified: false as const };
    }

    const { data: order, error } = await context.supabase
      .from("orders")
      .select("id, razorpay_order_id")
      .eq("id", data.orderId)
      .maybeSingle();
    if (error || !order) throw new Error("Order not found.");
    if (order.razorpay_order_id !== data.razorpayOrderId) {
      return { verified: false as const };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: uErr } = await supabaseAdmin
      .from("orders")
      .update({
        status: "paid",
        razorpay_payment_id: data.razorpayPaymentId,
        paid_at: new Date().toISOString(),
      })
      .eq("id", order.id)
      .eq("user_id", context.userId);
    if (uErr) throw new Error("We couldn't confirm your payment.");

    return { verified: true as const };
  });
