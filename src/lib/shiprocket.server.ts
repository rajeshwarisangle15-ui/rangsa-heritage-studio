// Server-only Shiprocket client. Credentials are read from secrets inside
// functions, never at module scope, and never reach the browser.
const SHIPROCKET_API = "https://apiv2.shiprocket.in/v1/external";

export const PARCEL = {
  weightKg: 0.4,
  lengthCm: 6.5,
  breadthCm: 6.5,
  heightCm: 1.5,
};

type TokenCache = { token: string; expiresAt: number };
let tokenCache: TokenCache | undefined;

function credentials() {
  const email = process.env["SHIPROCKET_EMAIL"];
  const password = process.env["SHIPROCKET_PASSWORD"];
  if (!email || !password) {
    throw new Error("Shiprocket is not configured.");
  }
  return { email, password };
}

export function pickupLocation(): string {
  return process.env["SHIPROCKET_PICKUP_LOCATION"] || "Rangsa Banglore";
}

async function getToken(): Promise<string> {
  if (tokenCache && tokenCache.expiresAt > Date.now()) return tokenCache.token;

  const { email, password } = credentials();
  const res = await fetch(`${SHIPROCKET_API}/auth/login`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      "user-agent": "RangSa/1.0 (+https://rangsa.in)",
    },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    // Body never echoes the credentials; it carries Shiprocket's own reason.
    console.error("Shiprocket login failed", res.status, (await res.text()).slice(0, 300));
    throw new Error("Shiprocket rejected our credentials.");
  }
  const body = (await res.json()) as { token?: string };
  if (!body.token) throw new Error("Shiprocket did not return a token.");

  // Shiprocket tokens last 10 days; refresh well before that.
  tokenCache = { token: body.token, expiresAt: Date.now() + 8 * 24 * 60 * 60 * 1000 };
  return body.token;
}

async function request<T>(
  path: string,
  init?: { method?: string; body?: unknown; retryOnAuth?: boolean },
): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${SHIPROCKET_API}${path}`, {
    method: init?.method ?? "GET",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      "user-agent": "RangSa/1.0 (+https://rangsa.in)",
      authorization: `Bearer ${token}`,
    },
    ...(init?.body === undefined ? {} : { body: JSON.stringify(init.body) }),
  });

  if (res.status === 401 && init?.retryOnAuth !== false) {
    tokenCache = undefined;
    return request<T>(path, { ...init, retryOnAuth: false });
  }

  const text = await res.text();
  if (!res.ok) {
    console.error("Shiprocket request failed", path, res.status, text.slice(0, 500));
    throw new Error("Shiprocket could not process this request.");
  }
  return (text ? JSON.parse(text) : {}) as T;
}

export type ShiprocketOrderItem = {
  name: string;
  sku: string;
  units: number;
  selling_price: number;
};

export type CreateShipmentInput = {
  orderId: string;
  createdAt: string;
  paymentMethod: "Prepaid" | "COD";
  subTotal: number;
  items: ShiprocketOrderItem[];
  customer: {
    name: string;
    email: string;
    phone: string;
    address1: string;
    address2: string | null;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
};

export type CreateShipmentResult = {
  order_id?: number | string;
  shipment_id?: number | string;
  status?: string;
  awb_code?: string | null;
  courier_name?: string | null;
};

export async function createAdhocOrder(input: CreateShipmentInput): Promise<CreateShipmentResult> {
  const [firstName, ...rest] = input.customer.name.trim().split(/\s+/);
  return request<CreateShipmentResult>("/orders/create/adhoc", {
    method: "POST",
    body: {
      order_id: input.orderId,
      order_date: input.createdAt.slice(0, 16).replace("T", " "),
      pickup_location: pickupLocation(),
      billing_customer_name: firstName || input.customer.name,
      billing_last_name: rest.join(" ") || ".",
      billing_address: input.customer.address1,
      billing_address_2: input.customer.address2 ?? "",
      billing_city: input.customer.city,
      billing_pincode: input.customer.pincode,
      billing_state: input.customer.state,
      billing_country: input.customer.country || "India",
      billing_email: input.customer.email,
      billing_phone: input.customer.phone,
      shipping_is_billing: true,
      order_items: input.items,
      payment_method: input.paymentMethod,
      sub_total: input.subTotal,
      length: PARCEL.lengthCm,
      breadth: PARCEL.breadthCm,
      height: PARCEL.heightCm,
      weight: PARCEL.weightKg,
    },
  });
}

export type AwbResult = {
  awb_assign_status?: number;
  response?: {
    data?: {
      awb_code?: string;
      courier_name?: string;
      shipment_id?: number | string;
    };
  };
};

export async function assignAwb(shipmentId: string | number): Promise<AwbResult> {
  return request<AwbResult>("/courier/assign/awb", {
    method: "POST",
    body: { shipment_id: shipmentId },
  });
}

export type TrackingResult = {
  tracking_data?: {
    track_status?: number;
    shipment_status?: number;
    shipment_track?: Array<{
      current_status?: string;
      courier_name?: string;
      awb_code?: string;
      edd?: string | null;
    }>;
    track_url?: string;
  };
};

export async function trackByAwb(awb: string): Promise<TrackingResult> {
  return request<TrackingResult>(`/courier/track/awb/${encodeURIComponent(awb)}`);
}

export type ServiceabilityResult = {
  data?: {
    available_courier_companies?: Array<{
      courier_name?: string;
      rate?: number;
      etd?: string;
      estimated_delivery_days?: string;
    }>;
  };
};

export async function checkServiceability(params: {
  deliveryPincode: string;
  pickupPincode: string;
  cod: boolean;
}): Promise<ServiceabilityResult> {
  const query = new URLSearchParams({
    pickup_postcode: params.pickupPincode,
    delivery_postcode: params.deliveryPincode,
    weight: String(PARCEL.weightKg),
    cod: params.cod ? "1" : "0",
  });
  return request<ServiceabilityResult>(`/courier/serviceability/?${query.toString()}`);
}
