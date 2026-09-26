// Server-only: records confirmed website orders in Shopify (Admin API).
// Payments stay with Razorpay / COD; Shopify is only the order record.
const SHOP_DOMAIN = "0pqyu1-0m.myshopify.com";
const API_VERSION = "2025-07";

// Website product -> Shopify variant (all three kits are ₹599 in Shopify).
const VARIANTS: Record<string, number> = {
  "aipan art kit": 51420499509415,
  "mandala art kit": 51420518744231,
  "gond art kit": 51420526837927,
  "aipan-coaster-set": 51420499509415,
  "mandala-wall-panel": 51420518744231,
  "gond-canvas-kit": 51420526837927,
};

export type ShopifySyncResult = { ok: boolean; shopifyOrderId: string | null; message: string };

export async function syncOrderToShopify(orderId: string): Promise<ShopifySyncResult> {
  const { getOrdersAppToken } = await import("./shopify-admin-auth.server");
  const token = await getOrdersAppToken();
  if (!token) return { ok: false, shopifyOrderId: null, message: "Shopify orders app is not configured." };

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .select(
      "id, status, payment_method, subtotal_inr, total_inr, razorpay_payment_id, shipping_name, shipping_email, shipping_phone, shipping_address1, shipping_address2, shipping_city, shipping_state, shipping_pincode, shipping_country, shopify_order_id",
    )
    .eq("id", orderId)
    .maybeSingle();
  if (error || !order) throw new Error("Order not found.");
  if (order.shopify_order_id) {
    return { ok: true, shopifyOrderId: order.shopify_order_id, message: "Already in Shopify." };
  }
  const isCod = order.payment_method === "cod";
  if (!isCod && order.status !== "paid") {
    return { ok: false, shopifyOrderId: null, message: "Order is not confirmed yet." };
  }

  const { data: lines } = await supabaseAdmin
    .from("order_items")
    .select("product_id, product_name, quantity, unit_price_inr")
    .eq("order_id", order.id);
  if (!lines || lines.length === 0) throw new Error("This order has no items.");

  const lineItems = lines.map((l) => {
    const variant =
      VARIANTS[(l.product_name ?? "").toLowerCase().trim()] ?? VARIANTS[l.product_id];
    const price = String(Number(l.unit_price_inr).toFixed(2));
    return variant
      ? { variant_id: variant, quantity: l.quantity, price }
      : { title: l.product_name ?? "RangSa Art Kit", quantity: l.quantity, price };
  });

  const shippingCost = Math.max(0, Number(order.total_inr) - Number(order.subtotal_inr));
  const [first, ...rest] = (order.shipping_name ?? "").trim().split(/\s+/);
  const address = {
    first_name: first || "Customer",
    last_name: rest.join(" ") || "",
    address1: order.shipping_address1 ?? "",
    address2: order.shipping_address2 ?? "",
    city: order.shipping_city ?? "",
    province: order.shipping_state ?? "",
    zip: order.shipping_pincode ?? "",
    country: order.shipping_country ?? "India",
    phone: order.shipping_phone ?? "",
  };

  const payload = {
    order: {
      line_items: lineItems,
      currency: "INR",
      email: order.shipping_email || undefined,
      phone: order.shipping_phone || undefined,
      shipping_address: address,
      billing_address: address,
      shipping_lines: shippingCost > 0
        ? [{ title: "Standard Shipping", price: shippingCost.toFixed(2), code: "standard" }]
        : [],
      financial_status: isCod ? "pending" : "paid",
      transactions: isCod
        ? [{ kind: "sale", status: "pending", amount: Number(order.total_inr).toFixed(2), gateway: "Cash on Delivery (COD)" }]
        : [{ kind: "sale", status: "success", amount: Number(order.total_inr).toFixed(2), gateway: "Razorpay", authorization: order.razorpay_payment_id ?? undefined }],
      tags: ["rangsa.in", isCod ? "COD" : "Razorpay"].join(", "),
      note: `Website order ${order.id}${order.razorpay_payment_id ? ` · Razorpay ${order.razorpay_payment_id}` : ""}`,
      source_identifier: order.id,
      send_receipt: false,
      send_fulfillment_receipt: false,
      inventory_behaviour: "decrement_obeying_policy",
    },
  };

  const res = await fetch(`https://${SHOP_DOMAIN}/admin/api/${API_VERSION}/orders.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify(payload),
  });
  const body = (await res.json().catch(() => ({}))) as {
    order?: { id: number; name: string };
    errors?: unknown;
  };
  if (!res.ok || !body.order) {
    console.error("Shopify order create failed", order.id, res.status, JSON.stringify(body.errors ?? body));
    return { ok: false, shopifyOrderId: null, message: "Shopify rejected the order." };
  }

  const shopifyOrderId = String(body.order.id);
  await supabaseAdmin
    .from("orders")
    .update({
      shopify_order_id: shopifyOrderId,
      shopify_order_name: body.order.name,
      shopify_synced_at: new Date().toISOString(),
    })
    .eq("id", order.id)
    .is("shopify_order_id", null);

  return { ok: true, shopifyOrderId, message: `Created ${body.order.name} in Shopify.` };
}
