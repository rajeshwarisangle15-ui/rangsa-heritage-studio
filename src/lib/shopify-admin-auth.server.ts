// Server-only: Admin API token for the "RangSa Orders" Dev Dashboard app,
// obtained via Shopify's client credentials grant (tokens last ~24h).
export const SHOP_DOMAIN = "0pqyu1-0m.myshopify.com";

let cached: { token: string; expiresAt: number } | null = null;

export async function getOrdersAppToken(): Promise<string | null> {
  const clientId = process.env["SHOPIFY_ORDERS_CLIENT_ID"];
  const clientSecret = process.env["SHOPIFY_ORDERS_CLIENT_SECRET"];
  if (!clientId || !clientSecret) return null;
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token;

  const res = await fetch(`https://${SHOP_DOMAIN}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Shopify token request failed [${res.status}]: ${text.slice(0, 300)}`);
  const body = JSON.parse(text) as { access_token?: string; expires_in?: number };
  if (!body.access_token) throw new Error("Shopify returned no access token.");
  cached = {
    token: body.access_token,
    expiresAt: Date.now() + (body.expires_in ?? 86_000) * 1000,
  };
  return cached.token;
}
