import { Link } from "@tanstack/react-router";
import hands from "@/assets/hands-creating.jpg";
import artisan from "@/assets/artisan-hands.jpg";
import gondArt from "@/assets/art-gond.jpg";
import mandalaKit from "@/assets/kit-mandala.jpg";
import gifting from "@/assets/gifting.jpg";
import { giftCategories, pillars, products, inr, artForms } from "@/lib/rangsa-data";
import { Elephant, Lotus, Paisley, Peacock } from "./Motifs";
import { Reveal, useInView } from "./Reveal";

/* ---------------- Storytelling ---------------- */

export function Storytelling() {
  return (
    <section className="section-y">
      <div className="container-page grid items-center gap-14 md:grid-cols-2 md:gap-16 lg:gap-20">
        <Reveal className="max-w-xl">
          <p className="eyebrow">Our Purpose</p>
          <h2 className="display-lg mt-4 max-w-md">Where Heritage Meets Your Hands</h2>
          <div className="mt-7 space-y-5">
            <p className="body-lede">
              Many Indian art forms once lived in everyday life — on doorsteps, walls, cloth and
              paper. Today, most of us can name them but few of us have ever drawn one.
            </p>
            <p className="body-lede">
              RangSa turns these forms into approachable DIY experiences. You get the story, the
              pigments and the guide lines — and you do the making. What you finish is a piece of
              heritage in your own hand.
            </p>
          </div>
          <Link
            to="/art-forms"
            className="mt-9 inline-block border-b border-gold/50 pb-1 text-[0.7rem] uppercase tracking-[0.2em] text-maroon transition-colors duration-500 hover:border-maroon"
          >
            Read the art forms
          </Link>
        </Reveal>

        <Reveal delay={140} className="zoom-frame border border-border/70">
          <img
            src={hands}
            alt="Hands painting fine white Aipan patterns onto a wooden panel"
            loading="lazy"
            width={1280}
            height={1600}
            className="aspect-[4/5] w-full object-cover"
          />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Why RangSa ---------------- */

const pillarIcons = [Lotus, Paisley, Peacock, Elephant] as const;

export function WhyRangSa() {
  return (
    <section className="haveli-wall section-y">
      <div className="container-page">
        <Reveal className="max-w-xl">
          <p className="eyebrow">Why RangSa</p>
          <h2 className="display-lg mt-4">Made slowly, kept for long</h2>
        </Reveal>

        <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p, i) => {
            const Icon = pillarIcons[i % pillarIcons.length]!;
            return (
              <Reveal key={p.title} delay={i * 110}>
                <div className="flex h-full flex-col border-t border-border pt-6">
                  <Icon className="h-8 w-11 text-gold" />
                  <h3 className="mt-6 text-2xl">{p.title}</h3>
                  <p className="body-note mt-3">{p.copy}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Process (drawn reveal) ---------------- */

const steps = [
  {
    title: "Tradition",
    copy: "An artisan, a brush and a form with centuries behind it.",
    image: artisan,
    alt: "An Indian artisan hand-painting traditional motifs with natural pigments",
  },
  {
    title: "Story",
    copy: "Where the art comes from, and why it was painted.",
    image: gondArt,
    alt: "A Gond painting, dot by dot, in forest colours",
  },
  {
    title: "The Kit",
    copy: "Pigments, brushes, surface, guide lines — all in one box.",
    image: mandalaKit,
    alt: "A RangSa mandala kit with pigments, brushes and surfaces laid out",
  },
  {
    title: "You Create",
    copy: "Something finished by your own hand, and kept.",
    image: hands,
    alt: "Hands painting fine white patterns onto a wooden panel",
  },
];

export function Process() {
  const { ref, shown } = useInView<HTMLDivElement>(0.2);

  return (
    <section ref={ref} className="section-y">
      <div className="container-page">
        <Reveal className="max-w-xl">
          <p className="eyebrow">The Journey</p>
          <h2 className="display-lg mt-4">From wall paintings to your table</h2>
        </Reveal>

        <svg
          viewBox="0 0 800 60"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="mt-12 h-10 w-full text-gold"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
        >
          <path d="M0 40h800" className="draw-line" data-shown={shown} pathLength={1} />
          <path
            d="M386 26c12 8 12 20 0 28-12-8-12-20 0-28z"
            className="draw-line"
            data-shown={shown}
            style={{ transitionDelay: "700ms" }}
            pathLength={1}
          />
        </svg>

        <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 150}>
              <div className="flex h-full flex-col">
                <div className="zoom-frame border border-border/70 bg-card">
                  <img
                    src={s.image}
                    alt={s.alt}
                    loading="lazy"
                    width={1024}
                    height={768}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <span className="mt-6 font-display text-3xl text-gold">0{i + 1}</span>
                <h3 className="mt-2 text-xl">{s.title}</h3>
                <p className="body-note mt-2">{s.copy}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- Product card + rail ---------------- */

export function ProductCard({
  product,
  index = 0,
}: {
  product: (typeof products)[number];
  index?: number;
}) {
  const form = artForms.find((f) => f.slug === product.form);
  return (
    <Reveal as="article" delay={index * 130} className="group h-full">
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="flex h-full flex-col"
      >
        <div className="zoom-frame border border-border/70 bg-card transition-shadow duration-700 group-hover:shadow-[var(--shadow-haveli)]">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            width={1280}
            height={1280}
            className="aspect-[4/5] w-full object-cover"
          />
        </div>
        <p className="mt-6 text-[0.6rem] uppercase tracking-[0.26em] text-muted-foreground">
          {form?.name}
        </p>
        <h3 className="mt-2 text-2xl leading-tight">{product.name}</h3>
        <p className="body-note mt-3">{product.short}</p>
        <p className="mt-3 text-[0.6rem] uppercase tracking-[0.22em] text-gold">
          DIY kit · Materials + instructions included
        </p>
        <div className="mt-auto flex items-baseline justify-between gap-4 pt-6">
          <span className="font-display text-xl text-maroon">{inr(product.price)}</span>
          <span className="border-b border-gold/50 pb-1 text-[0.65rem] uppercase tracking-[0.2em] text-maroon transition-colors duration-500 group-hover:border-maroon">
            Explore the kit
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

export function ProductRail() {
  return (
    <section className="section-y">
      <div className="container-page">
        <Reveal className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow">The Art Kits</p>
            <h2 className="display-lg mt-4">Which story will you create?</h2>
            <p className="body-note mt-5 max-w-md">
              Choose an art form and make it yours. Every kit arrives complete — pigments, brushes,
              the surface, step-by-step instructions and the story behind the art.
            </p>
          </div>
          <Link
            to="/shop"
            className="shrink-0 border-b border-gold/50 pb-1 text-[0.7rem] uppercase tracking-[0.2em] text-maroon transition-colors duration-500 hover:border-maroon"
          >
            View all kits
          </Link>
        </Reveal>

        <div className="mt-14 grid items-stretch gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Gifting ---------------- */

const giftAccent: Record<string, string> = {
  maroon: "text-maroon",
  royal: "text-royal",
  forest: "text-forest",
  terracotta: "text-terracotta",
};

export function Gifting() {
  return (
    <section className="haveli-wall section-y">
      <div className="container-page grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className="zoom-frame border border-border/70">
          <img
            src={gifting}
            alt="Maroon and deep green RangSa gift boxes with gold lotus foiling"
            loading="lazy"
            width={1600}
            height={1200}
            className="aspect-[4/5] w-full object-cover"
          />
        </Reveal>

        <Reveal delay={140} className="max-w-xl">
          <p className="eyebrow">Gifting</p>
          <h2 className="display-lg mt-4 max-w-sm">Give Something They Can Create.</h2>
          <p className="body-lede mt-6 max-w-md">
            Every kit arrives gift-ready — rigid box, gold-foiled lotus, handmade paper band and a
            blank card for your note.
          </p>

          <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {giftCategories.map((g) => (
              <div key={g.title} className="flex h-full flex-col border-t border-border pt-5">
                <h3 className={`text-xl ${giftAccent[g.accent]}`}>{g.title}</h3>
                <p className="body-note mt-2">{g.copy}</p>
              </div>
            ))}
          </div>

          <Link to="/gifting" className="btn-royal mt-12">
            Explore Gifting
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
