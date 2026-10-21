import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getForm, getProduct } from "@/lib/rangsa-data";
import { Price } from "@/components/rangsa/Price";
import { Reveal } from "@/components/rangsa/Reveal";
import { Lotus, Paisley, VineRule } from "@/components/rangsa/Motifs";
import { useCart } from "@/lib/cart-context";
import { useEffect, useState } from "react";
import { trackPixel } from "@/lib/pixel";

export const Route = createFileRoute("/product/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return { product, form: getForm(product.form)! };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Kit unavailable — RangSa" }, { name: "robots", content: "noindex" }],
      };
    }
    const title = `${loaderData.product.name} — RangSa`;
    const description = loaderData.product.short;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: ProductPage,
});

const journey = [
  { title: "Open", copy: "Open the kit and lay out the pigments." },
  { title: "Learn", copy: "Read the story card, trace a motif or two." },
  { title: "Create", copy: "Paint the panel at your own pace." },
  { title: "Display", copy: "Hang it, gift it, keep it." },
];

function ProductPage() {
  const { product, form } = Route.useLoaderData();
  const { add, setOpen } = useCart();
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    trackPixel("ViewContent", {
      content_ids: [product.slug],
      content_name: product.name,
      content_type: "product",
      content_category: form.name,
      value: product.price,
      currency: "INR",
    });
  }, [product.slug, product.name, product.price, form.name]);

  const addToCart = () => {
    const result = add(product.slug);
    setFeedback(result.message);
    if (result.ok) setOpen(true);
  };


  return (
    <div className="page-top">
      <div className="container-page grid items-start gap-12 md:grid-cols-2 md:gap-16">
        <Reveal className="zoom-frame rounded-[1.35rem] lg:rounded-[2.25rem] border border-border/70 shadow-[0_20px_45px_-30px_color-mix(in_oklab,var(--maroon)_26%,transparent)]">
          <img
            src={product.image}
            alt={product.name}
            width={1280}
            height={1280}
            className="aspect-square w-full object-cover"
          />
        </Reveal>

        <Reveal delay={120} className="md:py-6">
          <Link
            to="/collections/$slug"
            params={{ slug: form.slug }}
            className="eyebrow transition-colors hover:text-maroon"
          >
            {form.name} · {form.origin}
          </Link>
          <h1 className="display-lg mt-4">{product.name}</h1>
          <Price
            price={product.price}
            mrp={product.mrp}
            size="text-3xl"
            className="mt-5"
            showBadge
          />
          <VineRule className="mt-7 h-4 w-36 text-gold" />
          <p className="body-lede mt-7">{product.short}</p>

          <dl className="mt-9 grid gap-px overflow-hidden rounded-[1rem] border border-border bg-border sm:grid-cols-3 lg:rounded-[1.25rem]">
            {[
              ["Difficulty", product.difficulty],
              ["Time", product.time],
              ["Pieces", `${product.inside.length} items`],
            ].map(([k, v]) => (
              <div key={k} className="bg-background px-5 py-5">
                <dt className="text-[0.6rem] uppercase tracking-[0.24em] text-muted-foreground">
                  {k}
                </dt>
                <dd className="mt-2 font-display text-xl text-maroon">{v}</dd>
              </div>
            ))}
          </dl>

          {product.gifting && (
            <div className="mt-9 flex items-start gap-3 rounded-[1rem] lg:rounded-[1.25rem] border border-border/70 bg-secondary/50 px-5 py-4">
              <Paisley className="mt-1 h-6 w-7 shrink-0 text-gold" />
              <p className="text-sm font-light leading-relaxed text-muted-foreground">
                {product.gifting}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={addToCart}
            className="btn-royal mt-9 w-full sm:w-auto"
          >
            Start Creating
          </button>
          {feedback && (
            <p className="mt-4 text-sm font-light text-muted-foreground" role="status">
              {feedback}
            </p>
          )}
        </Reveal>
      </div>

      {/* Art form story */}
      <section className="haveli-wall mt-24 py-20 md:py-28">
        <div className="mx-auto max-w-3xl px-5 text-center md:px-10">
          <p className="eyebrow">The story of {form.name}</p>
          <Lotus className="mx-auto mt-6 h-6 w-10 text-gold" />
          <p className="body-lede mt-6">{form.story}</p>
        </div>
      </section>

      {/* What's inside */}
      <section className="py-20 md:py-28">
        <div className="container-page grid gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
          <Reveal>
            <p className="eyebrow">What's Inside</p>
            <h2 className="display-lg mt-4">Everything, nothing extra</h2>
          </Reveal>
          <Reveal delay={120}>
            <ul className="divide-y divide-border border-y border-border">
              {product.inside.map((item, i) => (
                <li key={item} className="flex items-baseline gap-5 py-5">
                  <span className="font-display text-lg text-gold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm font-light leading-relaxed text-foreground/85">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Journey */}
      <section className="haveli-wall py-20 md:py-28">
        <div className="container-page">
          <Reveal className="text-center">
            <p className="eyebrow">Your Creative Journey</p>
            <h2 className="display-lg mt-4">Four quiet steps</h2>
          </Reveal>
          <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {journey.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 150}>
                <span className="font-display text-4xl text-gold">0{i + 1}</span>
                <h3 className="mt-3 text-2xl">{s.title}</h3>
                <p className="mt-2 text-sm font-light leading-relaxed text-muted-foreground">
                  {s.copy}
                </p>
              </Reveal>
            ))}
          </ol>
          <div className="mt-16 text-center">
            <button type="button" onClick={addToCart} className="btn-royal">
              Start Creating
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
