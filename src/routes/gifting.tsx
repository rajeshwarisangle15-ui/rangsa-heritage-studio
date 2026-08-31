import { createFileRoute } from "@tanstack/react-router";
import gift from "@/assets/gifting.jpg";
import { giftCategories, products } from "@/lib/rangsa-data";
import { ProductCard } from "@/components/rangsa/Sections";
import { Reveal } from "@/components/rangsa/Reveal";
import { Paisley, VineRule } from "@/components/rangsa/Motifs";

const title = "Gifting — Give Something They Can Create | RangSa";
const description =
  "Gift-ready DIY Indian art kits in rigid boxes with gold-foiled lotus detailing. For friends, family, art lovers and curious minds.";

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
    <div className="pt-36">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Gifting</p>
          <h1 className="display-lg mt-4">Give Something They Can Create.</h1>
          <VineRule className="mx-auto mt-7 h-4 w-40 text-gold" />
          <p className="body-lede mx-auto mt-6 max-w-lg">
            A box that asks for an afternoon instead of a shelf.
          </p>
        </Reveal>

        <Reveal delay={120} className="zoom-frame mt-14 border border-gold/40">
          <img
            src={gift}
            alt="Stacked maroon and deep green RangSa gift boxes with gold lotus foiling"
            loading="lazy"
            width={1600}
            height={1200}
            className="aspect-[16/9] w-full object-cover"
          />
        </Reveal>

        <div className="mt-16 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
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

        <Reveal className="mt-24">
          <h2 className="display-lg">Ready to gift</h2>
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
