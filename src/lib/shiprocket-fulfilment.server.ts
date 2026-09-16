// Server-only fulfilment logic. Reads the order from the database (never from
// the browser) and pushes it to Shiprocket. Existing order rows are only ever
// updated with fulfilment fields — nothing is deleted or overwritten.
import {
  assignAwb,
  createAdhocOrder,
  trackByAwb,
  type ShiprocketOrderItem,
} from "./shiprocket.server";

export type FulfilResult = {
  ok: boolean;
  status: string;
  shiprocketOrderId: string | null;
  shipmentId: string | null;
  awb: string | null;
  courier: string | null;
  message: string;
};

function str(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  return String(value);
}

export async function fulfilOrderById(orderId: string): Promise<FulfilResult> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .select(
      "id, status, payment_method, created_at, subtotal_inr, total_inr, shipping_name, shipping_email, shipping_phone, shipping_address1, shipping_address2, shipping_city, shipping_state, shipping_pincode, shipping_country, shiprocket_order_id, shiprocket_shipment_id, awb_code, courier_name, shipping_status",
    )
    .eq("id", orderId)
    .maybeSingle();

  if (error) throw new Error("We couldn't read that order.");
  if (!order) throw new Error("Order not found.");

  const confirmed = order.status === "paid" || order.payment_method === "cod";
  if (!confirmed) {
    return {
      ok: false,
      status: order.shipping_status,
      shiprocketOrderId: str(order.shiprocket_order_id),
      shipmentId: str(order.shiprocket_shipment_id),
      awb: str(order.awb_code),
      courier: str(order.courier_name),
      message: "This order is not confirmed yet, so it wasn't sent to Shiprocket.",
    };
  }

  if (
    !order.shipping_name ||
    !order.shipping_phone ||
    !order.shipping_address1 ||
    !order.shipping_city ||
    !order.shipping_state ||
    !order.shipping_pincode
  ) {
    return {
      ok: false,
      status: order.shipping_status,
      shiprocketOrderId: str(order.shiprocket_order_id),
      shipmentId: str(order.shiprocket_shipment_id),
      awb: str(order.awb_code),
      courier: str(order.courier_name),
      message: "This order is missing delivery address details.",
    };
  }

  let shiprocketOrderId = str(order.shiprocket_order_id);
  let shipmentId = str(order.shiprocket_shipment_id);
  let awb = str(order.awb_code);
  let courier = str(order.courier_name);

  // Idempotent: never create a second Shiprocket order for the same order.
  if (!shiprocketOrderId) {
    const { data: lines, error: lineErr } = await supabaseAdmin
      .from("order_items")
      .select("product_id, product_name, quantity, unit_price_inr")
      .eq("order_id", order.id);
    if (lineErr) throw new Error("We couldn't read the order items.");
    if (!lines || lines.length === 0) throw new Error("This order has no items.");

    const items: ShiprocketOrderItem[] = lines.map((line) => ({
      name: line.product_name ?? "RangSa Art Kit",
      sku: line.product_id,
      units: line.quantity,
      selling_price: Number(line.unit_price_inr),
    }));

    const created = await createAdhocOrder({
      orderId: order.id,
      createdAt: order.created_at,
      paymentMethod: order.payment_method === "cod" ? "COD" : "Prepaid",
      subTotal: Number(order.subtotal_inr),
      items,
      customer: {
        name: order.shipping_name,
        email: order.shipping_email ?? "",
        phone: order.shipping_phone,
        address1: order.shipping_address1,
        address2: order.shipping_address2,
        city: order.shipping_city,
        state: order.shipping_state,
        pincode: order.shipping_pincode,
        country: order.shipping_country ?? "India",
      },
    });

    shiprocketOrderId = str(created.order_id);
    shipmentId = str(created.shipment_id);
    if (!shiprocketOrderId) throw new Error("Shiprocket did not return a shipment reference.");
  }

  // Assign a courier / AWB when we don't have one yet.
  if (shipmentId && !awb) {
    try {
      const assigned = await assignAwb(shipmentId);
      awb = str(assigned.response?.data?.awb_code);
      courier = str(assigned.response?.data?.courier_name);
    } catch (err) {
      console.error("Shiprocket AWB assignment failed", order.id, err);
    }
  }

  const status = awb ? "awb_assigned" : "created";
  const { error: uErr } = await supabaseAdmin
    .from("orders")
    .update({
      shiprocket_order_id: shiprocketOrderId,
      shiprocket_shipment_id: shipmentId,
      awb_code: awb,
      courier_name: courier,
      tracking_url: awb ? `https://shiprocket.co/tracking/${awb}` : null,
      shipping_status: status,
    })
    .eq("id", order.id);
  if (uErr) {
    console.error("Failed to save Shiprocket references", order.id, uErr);
    throw new Error("Shipment created, but we couldn't save its details.");
  }

  return {
    ok: true,
    status,
    shiprocketOrderId,
    shipmentId,
    awb,
    courier,
    message: awb
      ? `Shipment created with ${courier ?? "courier"} (AWB ${awb}).`
      : "Shipment created in Shiprocket. Courier not assigned yet.",
  };
}

export type ShipmentDetails = {
  orderId: string;
  status: string;
  awb: string | null;
  courier: string | null;
  trackingUrl: string | null;
  currentStatus: string | null;
  expectedDelivery: string | null;
};

export async function refreshShipmentByOrderId(orderId: string): Promise<ShipmentDetails> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .select("id, awb_code, courier_name, tracking_url, shipping_status, shipped_at")
    .eq("id", orderId)
    .maybeSingle();
  if (error) throw new Error("We couldn't read that order.");
  if (!order) throw new Error("Order not found.");

  if (!order.awb_code) {
    return {
      orderId: order.id,
      status: order.shipping_status,
      awb: null,
      courier: str(order.courier_name),
      trackingUrl: str(order.tracking_url),
      currentStatus: null,
      expectedDelivery: null,
    };
  }

  const tracking = await trackByAwb(order.awb_code);
  const leg = tracking.tracking_data?.shipment_track?.[0];
  const currentStatus = str(leg?.current_status);
  const courier = str(leg?.courier_name) ?? str(order.courier_name);
  const trackingUrl = str(tracking.tracking_data?.track_url) ?? str(order.tracking_url);

  const normalized = (currentStatus ?? "").toLowerCase();
  const shippingStatus = normalized.includes("deliver")
    ? "delivered"
    : normalized.includes("cancel")
      ? "cancelled"
      : normalized.includes("rto")
        ? "returned"
        : normalized
          ? "in_transit"
          : order.shipping_status;

  const shippedAt =
    !order.shipped_at && shippingStatus !== "created" && shippingStatus !== "pending"
      ? new Date().toISOString()
      : undefined;

  const { error: uErr } = await supabaseAdmin
    .from("orders")
    .update({
      shipping_status: shippingStatus,
      courier_name: courier,
      tracking_url: trackingUrl,
      ...(shippedAt ? { shipped_at: shippedAt } : {}),
    })
    .eq("id", order.id);
  if (uErr) console.error("Failed to save tracking update", order.id, uErr);

  return {
    orderId: order.id,
    status: shippingStatus,
    awb: order.awb_code,
    courier,
    trackingUrl,
    currentStatus,
    expectedDelivery: str(leg?.edd),
  };
}
