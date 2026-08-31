import { createFileRoute } from "@tanstack/react-router";
import { products } from "@/lib/rangsa-data";
import { ProductCard } from "@/components/rangsa/Sections";
import { Reveal } from "@/components/rangsa/Reveal";
import { VineRule } from "@/components/rangsa/Motifs";

const title = "Shop DIY Indian Art Kits — RangSa";
const description =
  "Premium DIY kits in Aipan, Mandala and Gond — pigments, guide lines, brushes and the story behind each art form.";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Shop,
});

function Shop() {
  return (
    <div className="pt-36 pb-10">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">The Collection</p>
          <h1 className="display-lg mt-4">Every kit is a small studio</h1>
          <VineRule className="mt-7 h-4 w-36 text-gold" />
          <p className="body-lede mt-6">
            Everything you need to sit down and make something — and nothing you don't.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
