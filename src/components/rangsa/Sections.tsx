import { Link } from "@tanstack/react-router";
import hands from "@/assets/hands-creating.jpg";
import artisan from "@/assets/artisan-hands.jpg";
import gondArt from "@/assets/art-gond.jpg";
import mandalaKit from "@/assets/kit-mandala.png.asset.json";
import gifting from "@/assets/gifting.jpg";
import { giftCategories, pillars, products, artForms } from "@/lib/rangsa-data";
import { whatsappLink, whatsappMessages } from "@/lib/site";
import { Elephant, Lotus, Paisley, Peacock } from "./Motifs";
import { Price } from "./Price";
import { Reveal, useInView } from "./Reveal";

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

        <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-7 sm:mt-10 sm:gap-x-10 sm:gap-y-8 md:mt-14 md:gap-y-12 lg:grid-cols-4">
          {pillars.map((p, i) => {
            const Icon = pillarIcons[i % pillarIcons.length]!;
            return (
              <Reveal key={p.title} delay={i * 110}>
                <div className="flex h-full flex-col border-t border-border pt-4 sm:pt-5 md:pt-6">
                  <Icon className="h-7 w-9 text-gold sm:h-8 sm:w-11" />
                  <h3 className="mt-3 text-xl sm:mt-4 sm:text-2xl md:mt-6">{p.title}</h3>
                  <p className="body-note mt-2 sm:mt-3">{p.copy}</p>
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
    image: mandalaKit.url,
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
          className="mt-6 h-6 w-full text-gold sm:mt-8 sm:h-8 md:mt-12 md:h-10"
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

        <ol className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-10 sm:gap-y-8 sm:overflow-visible sm:px-0 sm:pb-0 md:gap-y-12 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 150} className="min-w-[68%] snap-center sm:min-w-0">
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
                <span className="mt-3 font-display text-2xl text-gold sm:mt-4 sm:text-3xl md:mt-6">0{i + 1}</span>
                <h3 className="mt-1 text-xl sm:mt-2">{s.title}</h3>
                <p className="body-note mt-1 sm:mt-2">{s.copy}</p>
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
        <p className="mt-4 text-[0.6rem] uppercase tracking-[0.26em] text-muted-foreground md:mt-6">
          {form?.name}
        </p>
        <h3 className="mt-2 text-2xl leading-tight">{product.name}</h3>
        <p className="body-note mt-3">{product.short}</p>
        <p className="mt-3 text-[0.6rem] uppercase tracking-[0.22em] text-gold">
          DIY kit · Materials + instructions included
        </p>
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-4 pt-5 md:pt-6">
          <Price price={product.price} mrp={product.mrp} showBadge />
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

        <div className="scrollbar-none -mx-5 mt-7 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:mt-10 sm:grid sm:grid-cols-2 sm:gap-x-10 sm:gap-y-10 sm:overflow-visible sm:px-0 sm:pb-0 md:mt-14 md:gap-y-14 lg:grid-cols-3">
          {products.map((p, i) => (
            <div key={p.slug} className="min-w-[76%] snap-center sm:min-w-0">
              <ProductCard product={p} index={i} />
            </div>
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
      <div className="container-page grid items-start gap-6 sm:gap-8 lg:grid-cols-2 lg:gap-20">
        <Reveal className="zoom-frame border border-border/70">
          <img
            src={gifting}
            alt="Maroon and deep green RangSa gift boxes with gold lotus foiling"
            loading="lazy"
            width={1600}
            height={1200}
            className="aspect-[16/9] w-full object-cover sm:aspect-[4/5]"
          />
        </Reveal>

        <Reveal delay={140} className="max-w-xl">
          <p className="eyebrow">Corporate Gifting</p>
          <h2 className="display-lg mt-4 max-w-md">
            Make Your Corporate Gifting More Meaningful
          </h2>
          <p className="body-lede mt-4 max-w-md md:mt-6">
            Move beyond ordinary corporate gifts. Give your team, clients and partners an experience
            rooted in India's rich artistic heritage.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-5 sm:mt-8 sm:gap-x-10 sm:gap-y-6 md:mt-10 md:gap-y-8">
            {giftCategories.map((g) => (
              <div key={g.title} className="flex h-full flex-col border-t border-border pt-4 sm:pt-5">
                <h3 className={`text-lg sm:text-xl ${giftAccent[g.accent]}`}>{g.title}</h3>
                <p className="body-note mt-1 sm:mt-2">{g.copy}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-8 sm:gap-x-8 sm:gap-y-4 md:mt-12">
            <a
              href={whatsappLink(whatsappMessages.corporate)}
              target="_blank"
              rel="noreferrer noopener"
              className="btn-royal"
            >
              Enquire for Corporate Gifting
            </a>
            <Link
              to="/gifting"
              className="border-b border-gold/50 pb-1 text-[0.7rem] uppercase tracking-[0.2em] text-maroon transition-colors duration-500 hover:border-maroon"
            >
              See corporate gifting
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
