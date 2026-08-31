import { createFileRoute, notFound } from "@tanstack/react-router";
import { getForm, productsByForm } from "@/lib/rangsa-data";
import { ProductCard } from "@/components/rangsa/Sections";
import { Reveal } from "@/components/rangsa/Reveal";
import { Lotus, VineRule } from "@/components/rangsa/Motifs";

export const Route = createFileRoute("/collections/$slug")({
  loader: ({ params }) => {
    const form = getForm(params.slug);
    if (!form) throw notFound();
    return { form };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Collection unavailable — RangSa" }, { name: "robots", content: "noindex" }],
      };
    }
    const title = `${loaderData.form.name} Collection — RangSa`;
    const description = loaderData.form.short;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: CollectionPage,
});

function CollectionPage() {
  const { form } = Route.useLoaderData();
  const items = productsByForm(form.slug);

  return (
    <div className="pt-32">
      <section className="haveli-wall">
        <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-5 py-16 md:grid-cols-2 md:gap-20 md:px-10 md:py-24">
          <Reveal>
            <p className="eyebrow">{form.origin}</p>
            <h1 className="display-xl mt-4">{form.name}</h1>
            <VineRule className="mt-7 h-4 w-36 text-gold" />
            <p className="body-lede mt-7 max-w-md">{form.story}</p>
            <Lotus className="mt-8 h-6 w-10 text-gold" />
          </Reveal>
          <Reveal delay={140} className="zoom-frame arch border border-gold/40">
            <img
              src={form.art}
              alt={`${form.name} artwork`}
              width={1024}
              height={1280}
              className="aspect-[4/5] w-full object-cover"
            />
          </Reveal>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-5 py-20 md:px-10 md:py-28">
        <Reveal>
          <h2 className="display-lg">The {form.name} kits</h2>
        </Reveal>
        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
