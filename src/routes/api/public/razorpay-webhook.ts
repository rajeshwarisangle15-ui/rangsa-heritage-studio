import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

type WebhookPayment = {
  id?: string;
  status?: string;
  order_id?: string | null;
  amount?: number;
  notes?: Record<string, string> | null;
};

type WebhookBody = {
  event?: string;
  payload?: { payment?: { entity?: WebhookPayment } };
};

function signatureValid(rawBody: string, header: string | null, secret: string) {
  if (!header) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const given = Buffer.from(header, "utf8");
  const mine = Buffer.from(expected, "utf8");
  return given.length === mine.length && timingSafeEqual(given, mine);
}

async function handle(request: Request): Promise<Response> {
  const secret = process.env["RAZORPAY_WEBHOOK_SECRET"];
  if (!secret) {
    console.error("RAZORPAY_WEBHOOK_SECRET is not configured");
    return new Response("Not configured", { status: 500 });
  }

  const rawBody = await request.text();
  if (!signatureValid(rawBody, request.headers.get("x-razorpay-signature"), secret)) {
    return new Response("Invalid signature", { status: 401 });
  }

  let body: WebhookBody;
  try {
    body = JSON.parse(rawBody) as WebhookBody;
  } catch {
    return new Response("Invalid payload", { status: 400 });
  }

  const event = body.event ?? "";
  const payment = body.payload?.payment?.entity;

  // Only captured payments confirm an order. Failures are logged, never marked paid.
  if (event !== "payment.captured" && event !== "order.paid") {
    console.log("Razorpay webhook ignored", event, payment?.id, payment?.status);
    return new Response("ok");
  }
  if (!payment?.id || payment.status !== "captured") {
    console.log("Razorpay webhook not captured", event, payment?.id, payment?.status);
    return new Response("ok");
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  // Prefer our own order id carried in notes; fall back to the gateway reference.
  const noteOrderId = payment.notes?.["order_id"];
  let query = supabaseAdmin.from("orders").select("id, status, total_inr");
  query = noteOrderId
    ? query.eq("id", noteOrderId)
    : query.eq("razorpay_order_id", payment.order_id ?? "");

  const { data: order, error } = await query.maybeSingle();
  if (error) {
    console.error("Razorpay webhook order lookup failed", error);
    return new Response("Lookup failed", { status: 500 });
  }
  if (!order) {
    console.error("Razorpay webhook: no matching order", payment.id, payment.order_id);
    return new Response("ok");
  }

  // Idempotent: if the browser callback already confirmed it, do nothing.
  if (order.status === "paid") {
    return new Response("ok");
  }

  const expectedPaise = Math.round(Number(order.total_inr) * 100);
  if (typeof payment.amount === "number" && payment.amount !== expectedPaise) {
    console.error("Razorpay webhook amount mismatch", order.id, payment.amount, expectedPaise);
    return new Response("ok");
  }

  const { error: uErr } = await supabaseAdmin
    .from("orders")
    .update({
      status: "paid",
      razorpay_order_id: payment.order_id ?? null,
      razorpay_payment_id: payment.id,
      paid_at: new Date().toISOString(),
    })
    .eq("id", order.id)
    .neq("status", "paid");
  if (uErr) {
    console.error("Razorpay webhook update failed", uErr);
    return new Response("Update failed", { status: 500 });
  }

  console.log("Razorpay webhook confirmed order", order.id, payment.id);
  return new Response("ok");
}

export const Route = createFileRoute("/api/public/razorpay-webhook")({
  server: {
    handlers: {
      POST: ({ request }) => handle(request),
    },
  },
});
