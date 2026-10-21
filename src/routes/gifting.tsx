import { createFileRoute } from "@tanstack/react-router";
import gift from "@/assets/gifting.jpg";
import { giftCategories, products } from "@/lib/rangsa-data";
import { whatsappLink, whatsappMessages } from "@/lib/site";
import { ProductCard } from "@/components/rangsa/Sections";
import { Reveal } from "@/components/rangsa/Reveal";
import { Paisley, VineRule } from "@/components/rangsa/Motifs";

const title = "Corporate Gifting — Meaningful Indian Art Gifts | RangSa";
const description =
  "Corporate gifting with RangSa: bulk DIY Indian art kits for teams, clients, partners and events. Enquire on WhatsApp for volume orders.";

export const Route = createFileRoute("/gifting")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: GiftingPage,
});

const accent: Record<string, string> = {
  maroon: "text-maroon",
  royal: "text-royal",
  forest: "text-forest",
  terracotta: "text-terracotta",
};

function GiftingPage() {
  return (
    <div className="page-top">
      <div className="container-page">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Corporate Gifting</p>
          <h1 className="display-lg mt-4">Make Your Corporate Gifting More Meaningful</h1>
          <VineRule className="mx-auto mt-7 h-4 w-40 text-gold" />
          <p className="body-lede mx-auto mt-6 max-w-xl">
            Move beyond ordinary corporate gifts. Give your team, clients and partners an experience
            rooted in India's rich artistic heritage.
          </p>
          <a
            href={whatsappLink(whatsappMessages.corporate)}
            target="_blank"
            rel="noreferrer noopener"
            className="btn-royal mt-9 inline-block"
          >
            Enquire for Corporate Gifting
          </a>
        </Reveal>

        <Reveal delay={120} className="zoom-frame mt-14 rounded-[1.35rem] lg:rounded-[2.25rem] border border-border/70 shadow-[0_20px_45px_-30px_color-mix(in_oklab,var(--maroon)_26%,transparent)]">
          <img
            src={gift}
            alt="Stacked maroon and deep green RangSa gift boxes with gold lotus foiling"
            loading="lazy"
            width={1600}
            height={1200}
            className="aspect-[16/9] w-full object-cover"
          />
        </Reveal>

        <div className="mt-16 grid gap-px overflow-hidden rounded-[1.25rem] border border-border bg-border sm:grid-cols-2 lg:grid-cols-4 lg:rounded-[1.75rem]">
          {giftCategories.map((g, i) => (
            <Reveal key={g.title} delay={i * 110} className="bg-background">
              <div className="h-full px-8 py-12">
                <Paisley className="h-7 w-9 text-gold" />
                <h2 className={`mt-7 text-2xl ${accent[g.accent]}`}>{g.title}</h2>
                <p className="mt-3 text-sm font-light leading-relaxed text-muted-foreground">
                  {g.copy}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-24 max-w-2xl">
          <p className="eyebrow">How it works</p>
          <h2 className="display-lg mt-4">Bulk orders, handled with care</h2>
          <p className="body-note mt-5">
            Tell us the quantity, the occasion and your timeline. We'll share bulk pricing, branding
            and personalisation options, and arrange delivery to one address or many.
          </p>
          <a
            href={whatsappLink(whatsappMessages.corporate)}
            target="_blank"
            rel="noreferrer noopener"
            className="btn-royal mt-9 inline-block"
          >
            Enquire for Corporate Gifting
          </a>
        </Reveal>

        <Reveal className="mt-24">
          <h2 className="display-lg">Kits available for corporate orders</h2>
        </Reveal>
        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
