type FbqEvent = "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase";

type FbqParams = {
  content_ids?: string[];
  content_name?: string;
  content_type?: string;
  content_category?: string;
  contents?: { id: string; quantity: number; item_price?: number | undefined }[];
  value?: number;
  currency?: string;
  num_items?: number;
};

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

/** Fires a custom event on the pixel already installed in the page head. */
export function trackPixelCustom(event: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  try {
    window.fbq("trackCustom", event, params ?? {});
  } catch {
    /* tracking must never break the shopping experience */
  }
}

/** Fires a Meta standard event on the pixel already installed in the page head. */
export function trackPixel(event: FbqEvent, params?: FbqParams, eventID?: string) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  try {
    if (eventID) window.fbq("track", event, params ?? {}, { eventID });
    else window.fbq("track", event, params ?? {});
  } catch {
    /* tracking must never break the shopping experience */
  }
}
