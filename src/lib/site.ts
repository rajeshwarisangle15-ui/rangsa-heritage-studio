/**
 * Single place for RangSa's real-world brand details.
 * Replace the values below with the official accounts — the UI reads from here,
 * so nothing else needs to change.
 */
export const site = {
  instagram: "https://www.instagram.com/rangsa.arts/",
  instagramHandle: "@rangsa.arts",
  location: "Bangalore, Karnataka, India",
  /** Set to a real address to show an email link in the footer / contact page. */
  email: "",
  /** Single configurable WhatsApp number — digits only, with country code. */
  whatsapp: "918511394909",
  whatsappDisplay: "+91 85113 94909",
} as const;

export const whatsappMessages = {
  general: "Hi RangSa! I'd like to know more about your DIY art kits.",
  corporate:
    "Hi RangSa! I'm interested in corporate gifting. Could you share more details?",
} as const;

/** Builds a wa.me link that works on both mobile and desktop WhatsApp. */
export const whatsappLink = (message: string = whatsappMessages.general) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
