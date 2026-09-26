import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  checkCourierOptions,
  createShipment,
  listFulfilmentOrders,
  refreshShipment,
  setShippingStatus,
} from "@/lib/shipping.functions";
import { inr } from "@/lib/rangsa-data";

const title = "Shipping & Fulfilment — RangSa Admin";
const description = "Internal RangSa page for creating and tracking Shiprocket shipments.";

export const Route = createFileRoute("/_authenticated/admin/shipping")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminShippingPage,
});

const STATUSES = [
  "pending",
  "created",
  "awb_assigned",
  "in_transit",
  "delivered",
  "cancelled",
  "returned",
];

function AdminShippingPage() {
  const queryClient = useQueryClient();
  const listOrders = useServerFn(listFulfilmentOrders);
  const ship = useServerFn(createShipment);
  const refresh = useServerFn(refreshShipment);
  const setStatus = useServerFn(setShippingStatus);
  const courierOptions = useServerFn(checkCourierOptions);

  const [notice, setNotice] = useState("");
  const [pincode, setPincode] = useState("");

  const orders = useQuery({
    queryKey: ["admin-fulfilment-orders"],
    queryFn: () => listOrders(),
    retry: false,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-fulfilment-orders"] });

  const shipMutation = useMutation({
    mutationFn: (orderId: string) => ship({ data: { orderId } }),
    onSuccess: (result) => {
      setNotice(result.message);
      void invalidate();
    },
    onError: (err: Error) => setNotice(err.message),
  });

  const refreshMutation = useMutation({
    mutationFn: (orderId: string) => refresh({ data: { orderId } }),
    onSuccess: (result) => {
      setNotice(
        result.currentStatus
          ? `Latest courier update: ${result.currentStatus}`
          : "No courier update available yet.",
      );
      void invalidate();
    },
    onError: (err: Error) => setNotice(err.message),
  });

  const statusMutation = useMutation({
    mutationFn: (vars: { orderId: string; status: string }) => setStatus({ data: vars }),
    onSuccess: (result) => {
      setNotice(`Shipping status set to ${result.status}.`);
      void invalidate();
    },
    onError: (err: Error) => setNotice(err.message),
  });

  const courierMutation = useMutation({
    mutationFn: (code: string) => courierOptions({ data: { pincode: code } }),
    onError: (err: Error) => setNotice(err.message),
  });

  const DONE = ["delivered", "cancelled", "returned"];
  const kitSummary = (() => {
    const pending = (orders.data?.orders ?? []).filter(
      (o) => !DONE.includes(String(o.shipping_status)),
    );
    const map = new Map<string, { name: string; units: number; online: number; cod: number }>();
    let totalUnits = 0;
    for (const o of pending) {
      const isCod = o.payment_method === "cod";
      for (const line of o.order_items ?? []) {
        const name = line.product_name ?? "Kit";
        const qty = Number(line.quantity) || 0;
        const row = map.get(name) ?? { name, units: 0, online: 0, cod: 0 };
        row.units += qty;
        if (isCod) row.cod += qty;
        else row.online += qty;
        map.set(name, row);
        totalUnits += qty;
      }
    }
    return {
      rows: [...map.values()].sort((a, b) => b.units - a.units),
      totalUnits,
      orderCount: pending.length,
    };
  })();

  if (orders.isError) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-serif text-2xl">Shipping</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          This page is only available to the RangSa team.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <h1 className="font-serif text-2xl sm:text-3xl">Shipping &amp; Fulfilment</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Create Shiprocket shipments from confirmed orders, fetch AWB and courier details, and update
        shipping status.
      </p>

      {notice ? (
        <p className="mt-4 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm">
          {notice}
        </p>
      ) : null}

      <section className="mt-8 rounded-lg border border-border p-4">
        <h2 className="text-sm font-medium uppercase tracking-wide">Kits to prepare</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Units still to be made and packed, across orders not yet delivered, cancelled or returned.
        </p>
        {orders.isLoading ? (
          <p className="mt-3 text-sm text-muted-foreground">Loading…</p>
        ) : kitSummary.rows.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Nothing pending right now.</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {kitSummary.rows.map((row) => (
              <div key={row.name} className="rounded-md border border-border px-3 py-3">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">
                  {row.name}
                </div>
                <div className="mt-1 font-serif text-2xl">{row.units}</div>
                <div className="text-xs text-muted-foreground">
                  {row.units === 1 ? "unit" : "units"} · {row.online} online · {row.cod} COD
                </div>
              </div>
            ))}
            <div className="rounded-md border border-border bg-muted/40 px-3 py-3">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Total</div>
              <div className="mt-1 font-serif text-2xl">{kitSummary.totalUnits}</div>
              <div className="text-xs text-muted-foreground">
                across {kitSummary.orderCount} {kitSummary.orderCount === 1 ? "order" : "orders"}
              </div>
            </div>
          </div>
        )}
      </section>


      <section className="mt-8 rounded-lg border border-border p-4">
        <h2 className="text-sm font-medium uppercase tracking-wide">Courier check</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            value={pincode}
            onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="Delivery pincode"
            className="w-40 rounded-md border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => courierMutation.mutate(pincode)}
            disabled={pincode.length !== 6 || courierMutation.isPending}
            className="rounded-md border border-border px-3 py-2 text-sm disabled:opacity-50"
          >
            {courierMutation.isPending ? "Checking…" : "Check couriers"}
          </button>
        </div>
        {courierMutation.data ? (
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            {courierMutation.data.couriers.length === 0 ? (
              <li>No couriers available for this pincode.</li>
            ) : (
              courierMutation.data.couriers.map((c) => (
                <li key={c.name}>
                  {c.name}
                  {c.rate !== null ? ` — ${inr(c.rate)}` : ""}
                  {c.days ? ` — ${c.days} days` : ""}
                </li>
              ))
            )}
          </ul>
        ) : null}
      </section>

      <section className="mt-8 overflow-x-auto">
        {orders.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading orders…</p>
        ) : (
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="py-2 pr-3">Order</th>
                <th className="py-2 pr-3">Items</th>
                <th className="py-2 pr-3">Payment</th>
                <th className="py-2 pr-3">Deliver to</th>
                <th className="py-2 pr-3">Shipping</th>
                <th className="py-2 pr-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(orders.data?.orders ?? []).map((order) => (
                <tr key={order.id} className="border-t border-border align-top">
                  <td className="py-3 pr-3">
                    <div className="font-medium">{order.id.slice(0, 8)}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString("en-IN")}
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    {(order.order_items ?? []).map((line, i) => (
                      <div key={i}>
                        {line.product_name ?? "Kit"} × {line.quantity}
                      </div>
                    ))}
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    <div>{order.payment_method === "cod" ? "COD" : "Online"}</div>
                    <div className="text-muted-foreground">
                      {order.status} · {inr(Number(order.total_inr))}
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    <div>{order.shipping_name ?? "—"}</div>
                    <div className="text-muted-foreground">
                      {[order.shipping_city, order.shipping_state, order.shipping_pincode]
                        .filter(Boolean)
                        .join(", ")}
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    <div>{order.shipping_status}</div>
                    {order.awb_code ? (
                      <div className="text-muted-foreground">
                        {order.courier_name ?? "Courier"} · AWB {order.awb_code}
                      </div>
                    ) : null}
                    {order.tracking_url ? (
                      <a
                        href={order.tracking_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        Track
                      </a>
                    ) : null}
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => shipMutation.mutate(order.id)}
                        disabled={shipMutation.isPending}
                        className="rounded-md border border-border px-2 py-1 text-xs disabled:opacity-50"
                      >
                        {order.shiprocket_order_id ? "Sync shipment" : "Send to Shiprocket"}
                      </button>
                      <button
                        type="button"
                        onClick={() => refreshMutation.mutate(order.id)}
                        disabled={refreshMutation.isPending}
                        className="rounded-md border border-border px-2 py-1 text-xs disabled:opacity-50"
                      >
                        Refresh tracking
                      </button>
                      <select
                        value={order.shipping_status}
                        onChange={(e) =>
                          statusMutation.mutate({ orderId: order.id, status: e.target.value })
                        }
                        className="rounded-md border border-border bg-background px-2 py-1 text-xs"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
