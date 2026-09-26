import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type AuthContext = {
  supabase: {
    rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => Promise<{
      data: boolean | null;
      error: unknown;
    }>;
  };
  userId: string;
};

async function assertAdmin(context: AuthContext) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || !data) throw new Error("Forbidden");
}

function validOrderId(input: { orderId?: unknown }) {
  if (!input || typeof input.orderId !== "string" || input.orderId.length < 10) {
    throw new Error("A valid order is required.");
  }
  return { orderId: input.orderId };
}

/** Admin: list orders with their fulfilment state. */
export const listFulfilmentOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context as unknown as AuthContext);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data, error } = await supabaseAdmin
      .from("orders")
      .select(
        "id, created_at, status, payment_method, total_inr, shipping_name, shipping_city, shipping_state, shipping_pincode, shipping_status, awb_code, courier_name, tracking_url, shiprocket_order_id, order_items(product_name, quantity)",
      )
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error("We couldn't load the orders.");
    return { orders: data ?? [] };
  });

/** Admin: push an existing order to Shiprocket and assign a courier. */
export const createShipment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(validOrderId)
  .handler(async ({ data, context }) => {
    await assertAdmin(context as unknown as AuthContext);
    const { fulfilOrderById } = await import("./shiprocket-fulfilment.server");
    return fulfilOrderById(data.orderId);
  });

/** Admin: fetch the latest AWB / courier / status from Shiprocket. */
export const refreshShipment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(validOrderId)
  .handler(async ({ data, context }) => {
    await assertAdmin(context as unknown as AuthContext);
    const { refreshShipmentByOrderId } = await import("./shiprocket-fulfilment.server");
    return refreshShipmentByOrderId(data.orderId);
  });

const MANUAL_STATUSES = [
  "pending",
  "created",
  "awb_assigned",
  "in_transit",
  "delivered",
  "cancelled",
  "returned",
] as const;

/** Admin: set a shipping status by hand (e.g. hand-delivered orders). */
export const setShippingStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { orderId: string; status: string }) => {
    const { orderId } = validOrderId(input);
    if (!MANUAL_STATUSES.includes(input?.status as (typeof MANUAL_STATUSES)[number])) {
      throw new Error("Unknown shipping status.");
    }
    return { orderId, status: input.status };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context as unknown as AuthContext);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("orders")
      .update({
        shipping_status: data.status,
        ...(data.status === "in_transit" ? { shipped_at: new Date().toISOString() } : {}),
      })
      .eq("id", data.orderId);
    if (error) throw new Error("We couldn't update the shipping status.");
    return { ok: true as const, status: data.status };
  });

/** Admin: courier options and rates for a pincode. */
export const checkCourierOptions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { pincode: string; cod?: boolean; pickupPincode?: string }) => {
    if (!input || !/^\d{6}$/.test(input.pincode ?? "")) {
      throw new Error("Enter a 6-digit pincode.");
    }
    return {
      pincode: input.pincode,
      cod: Boolean(input.cod),
      pickupPincode: /^\d{6}$/.test(input.pickupPincode ?? "") ? input.pickupPincode! : "560001",
    };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context as unknown as AuthContext);
    const { checkServiceability } = await import("./shiprocket.server");
    const result = await checkServiceability({
      deliveryPincode: data.pincode,
      pickupPincode: data.pickupPincode,
      cod: data.cod,
    });
    const couriers = (result.data?.available_courier_companies ?? []).slice(0, 10).map((c) => ({
      name: c.courier_name ?? "Courier",
      rate: typeof c.rate === "number" ? c.rate : null,
      days: c.estimated_delivery_days ?? null,
      etd: c.etd ?? null,
    }));
    return { couriers };
  });

/**
 * Called right after the customer's own order is confirmed. Ownership is
 * checked against the signed-in user; failures never block the order.
 */
export const createShipmentForMyOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(validOrderId)
  .handler(async ({ data, context }) => {
    const ctx = context as unknown as AuthContext;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: order } = await supabaseAdmin
      .from("orders")
      .select("id, user_id")
      .eq("id", data.orderId)
      .maybeSingle();
    if (!order || order.user_id !== ctx.userId) throw new Error("Order not found.");

    // Record the confirmed order in Shopify (never blocks the order).
    try {
      const { syncOrderToShopify } = await import("./shopify-orders.server");
      await syncOrderToShopify(data.orderId);
    } catch (err) {
      console.error("Shopify order sync failed", data.orderId, err);
    }

    try {
      const { fulfilOrderById } = await import("./shiprocket-fulfilment.server");
      const result = await fulfilOrderById(data.orderId);
      return { queued: result.ok };
    } catch (err) {
      console.error("Auto fulfilment failed", data.orderId, err);
      return { queued: false as const };
    }
  });
