import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/rangsa/Reveal";
import { VineRule } from "@/components/rangsa/Motifs";
import { site, whatsappLink } from "@/lib/site";

const title = "Terms & Conditions — RangSa Art Kits";
const description =
  "RangSa purchase terms: pre-orders, online payment and Cash on Delivery, shipping, and our no-returns and no-exchanges policy on DIY Indian art kits.";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: TermsPage,
});

const sections = [
  {
    heading: "Returns & Exchanges",
    body: [
      "Returns and exchanges are not available for RangSa art kits. All purchases are final.",
      "Because every kit contains pigments, brushes and pre-marked surfaces that cannot be resold once opened, we are unable to accept returns, exchanges or cancellations after an order is placed.",
    ],
  },
  {
    heading: "Pre-orders & Early-stage Purchases",
    body: [
      "RangSa is currently accepting pre-orders. Your kit is made and packed after your order is confirmed, so dispatch may take longer than a ready-stock purchase. We share dispatch details by email or WhatsApp as soon as your kit is on its way.",
      "Kit contents, motifs and packaging may vary slightly as we refine each kit at this early stage. The art form, materials and finished result stay as described.",
    ],
  },
  {
    heading: "Payments",
    body: [
      "You can pay online or choose Cash on Delivery. Cash on Delivery is available across serviceable PIN codes in India, and the full order amount is collected in cash when your kit is delivered.",
      "Online payments are processed securely by Razorpay, and RangSa never stores your card or banking details.",
      "All prices are in Indian Rupees (₹) and include applicable taxes unless stated otherwise.",
    ],
  },
  {
    heading: "Shipping & Delivery",
    body: [
      "We ship across India from our studio in Bangalore, Karnataka. Please enter a complete and accurate delivery address, phone number and PIN code at checkout — we cannot change an address once a kit has been dispatched.",
      "If a parcel arrives damaged in transit, write to us on WhatsApp within 48 hours of delivery with photographs of the packaging and contents, and we will do our best to help.",
    ],
  },
  {
    heading: "Handmade Kits",
    body: [
      "Every kit is assembled by hand and several components are made by artisans, so small variations in colour, grain and finish are natural and are not defects.",
    ],
  },
  {
    heading: "Use of Artwork & Content",
    body: [
      "The artwork you create with a RangSa kit is entirely yours. The photographs, illustrations, motifs, pattern booklets and written content on this website belong to RangSa and may not be reproduced commercially without permission.",
    ],
  },
];

function TermsPage() {
  return (
    <div className="page-top pb-4">
      <div className="container-page">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">Terms & Conditions</p>
          <h1 className="display-lg mt-4">Our purchase terms</h1>
          <VineRule className="mt-7 h-4 w-36 text-gold" />
          <p className="body-lede mt-6">
            Everything worth knowing before you order a RangSa kit — written plainly, in one place.
          </p>
        </Reveal>

        <Reveal delay={100} className="mt-12 max-w-2xl border-l-2 border-terracotta pl-6">
          <p className="font-display text-2xl leading-snug text-maroon">
            Returns and exchanges are not available for RangSa art kits. All purchases are final.
          </p>
        </Reveal>

        <div className="mt-16 grid max-w-3xl gap-12">
          {sections.map((s, i) => (
            <Reveal key={s.heading} delay={i * 90}>
              <div className="border-t border-border pt-6">
                <h2 className="text-2xl text-maroon">{s.heading}</h2>
                <div className="mt-4 space-y-4">
                  {s.body.map((p) => (
                    <p key={p} className="body-note">
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={200} className="mt-16 border-t border-border/70 pt-6">
          <p className="body-note max-w-xl">
            Questions about these terms? Message us on{" "}
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noreferrer noopener"
              className="border-b border-gold/50 text-maroon transition-colors hover:border-maroon"
            >
              WhatsApp ({site.whatsappDisplay})
            </a>{" "}
            or on Instagram at {site.instagramHandle}.
          </p>
        </Reveal>
      </div>
    </div>
  );
}
