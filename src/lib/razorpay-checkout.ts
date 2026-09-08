const SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

type RazorpayResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = {
  open: () => void;
  on: (event: string, handler: (payload: unknown) => void) => void;
};

type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

export function loadRazorpayScript(): Promise<RazorpayConstructor> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Razorpay can only load in the browser."));
      return;
    }
    if (window.Razorpay) {
      resolve(window.Razorpay);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    const script = existing ?? document.createElement("script");
    const onLoad = () => {
      if (window.Razorpay) resolve(window.Razorpay);
      else reject(new Error("Razorpay failed to load."));
    };
    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", () => reject(new Error("Razorpay failed to load.")), {
      once: true,
    });
    if (!existing) {
      script.src = SCRIPT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
  });
}

export type OpenCheckoutArgs = {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill?: { name?: string | undefined; email?: string | undefined; contact?: string | undefined };
  onSuccess: (response: RazorpayResponse) => void;
  onDismiss: () => void;
  onFailed: (message: string) => void;
};

export async function openRazorpayCheckout(args: OpenCheckoutArgs) {
  const Razorpay = await loadRazorpayScript();
  const instance = new Razorpay({
    key: args.keyId,
    order_id: args.orderId,
    amount: args.amount,
    currency: args.currency,
    name: args.name,
    description: args.description,
    prefill: args.prefill ?? {},
    theme: { color: "#4A2F24" },
    handler: (response: RazorpayResponse) => args.onSuccess(response),
    modal: { ondismiss: () => args.onDismiss() },
  });
  instance.on("payment.failed", (payload: unknown) => {
    const description = (payload as { error?: { description?: string } })?.error?.description;
    args.onFailed(description ?? "The payment could not be completed.");
  });
  instance.open();
}
