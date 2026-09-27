import { createFileRoute } from "@tanstack/react-router";
import { Instagram } from "lucide-react";
import { Reveal } from "@/components/rangsa/Reveal";
import { VineRule } from "@/components/rangsa/Motifs";
import { site } from "@/lib/site";

const title = "Contact RangSa — DIY Indian Art Kits";
const description =
  "Get in touch with RangSa, a DIY Indian art kit studio based in Bangalore, Karnataka. Orders are open, including bulk orders; Cash on Delivery available.";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="page-top pb-4">
      <div className="container-page">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">Contact</p>
          <h1 className="display-lg mt-4">Say hello to the studio</h1>
          <VineRule className="mt-7 h-4 w-36 text-gold" />
          <p className="body-lede mt-6">
            Questions about a kit, a bulk or gifting order, or the art forms themselves — Instagram
            is the fastest way to reach us.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          <Reveal>
            <div className="border-t border-border pt-6">
              <h2 className="eyebrow">Instagram</h2>
              <a
                href={site.instagram}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-4 inline-flex items-center gap-3 font-display text-2xl text-maroon"
              >
                {site.instagramHandle}
                <Instagram className="h-5 w-5 text-gold" strokeWidth={1.2} />
              </a>
              <p className="body-note mt-3">Messages and kit updates.</p>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="border-t border-border pt-6">
              <h2 className="eyebrow">Studio</h2>
              <p className="mt-4 font-display text-2xl text-maroon">{site.location}</p>
              <p className="body-note mt-3">Kits are packed and shipped from here.</p>
            </div>
          </Reveal>

          {site.email && (
            <Reveal delay={240}>
              <div className="border-t border-border pt-6">
                <h2 className="eyebrow">Email</h2>
                <a
                  href={`mailto:${site.email}`}
                  className="mt-4 inline-block font-display text-2xl text-maroon"
                >
                  {site.email}
                </a>
              </div>
            </Reveal>
          )}
        </div>

        <Reveal delay={200} className="mt-16 border-t border-border/70 pt-6">
          <p className="body-note max-w-lg">
            Orders are now open, including bulk orders. You can pay online or choose Cash on
            Delivery — both options are available at checkout.
          </p>
        </Reveal>
      </div>
    </div>
  );
}
