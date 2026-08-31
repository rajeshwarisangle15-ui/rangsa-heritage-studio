import { Link } from "@tanstack/react-router";
import hands from "@/assets/hands-creating.jpg";
import gifting from "@/assets/gifting.jpg";
import { giftCategories, pillars, products, inr, artForms } from "@/lib/rangsa-data";
import { Elephant, Lotus, Paisley, Peacock, PeacockFeather, VineRule } from "./Motifs";
import { Reveal, useInView } from "./Reveal";

/* ---------------- Storytelling ---------------- */

export function Storytelling() {
  return (
    <section className="py-24 md:py-36">
      <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 md:grid-cols-2 md:gap-20 md:px-10">
        <Reveal>
          <p className="eyebrow">Our Purpose</p>
          <h2 className="display-lg mt-4 max-w-md">Where Heritage Meets Your Hands</h2>
          <VineRule className="mt-7 h-4 w-36 text-gold" />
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
          <div className="mt-9 flex items-center gap-6 text-gold">
            <Lotus className="h-6 w-10" />
            <Paisley className="h-7 w-8" />
            <Elephant className="h-7 w-10 text-forest/70" />
          </div>
        </Reveal>

        <Reveal delay={140} className="relative">
          <div className="arch zoom-frame border border-gold/40">
            <img
              src={hands}
              alt="Hands painting fine white Aipan patterns onto a wooden panel"
              loading="lazy"
              width={1280}
              height={1600}
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <PeacockFeather className="absolute -bottom-8 -left-8 hidden h-32 w-9 text-maroon/25 lg:block" />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Why RangSa ---------------- */

const pillarIcons = [Lotus, Paisley, Peacock, Elephant];

export function WhyRangSa() {
  return (
    <section className="haveli-wall py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Reveal className="text-center">
          <p className="eyebrow">Why RangSa</p>
          <h2 className="display-lg mt-4">Made slowly, kept for long</h2>
        </Reveal>

        <div className="mt-16 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p, i) => {
            const Icon = pillarIcons[i];
            return (
              <Reveal key={p.title} delay={i * 120} className="bg-background">
                <div className="group h-full px-8 py-12 transition-colors duration-700 hover:bg-secondary/70">
                  <Icon className="h-9 w-12 text-gold transition-colors duration-700 group-hover:text-maroon" />
                  <h3 className="mt-8 text-2xl">{p.title}</h3>
                  <p className="mt-3 text-sm font-light leading-relaxed text-muted-foreground">
                    {p.copy}
                  </p>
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
  { title: "Traditional Art", copy: "A form with centuries behind it." },
  { title: "Story", copy: "Where it comes from, and why it was made." },
  { title: "DIY Experience", copy: "Pigments, guide lines, and a slow afternoon." },
  { title: "Your Creation", copy: "Something finished by your own hand." },
];

export function Process() {
  const { ref, shown } = useInView<HTMLDivElement>(0.2);

  return (
    <section ref={ref} className="py-24 md:py-32">
      <div className="mx-auto max-w-[1100px] px-5 text-center md:px-10">
        <p className="eyebrow">The Journey</p>
        <h2 className="display-lg mt-4">From wall paintings to your table</h2>

        <svg
          viewBox="0 0 800 120"
          aria-hidden="true"
          className="mx-auto mt-14 h-24 w-full text-gold"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
        >
          <path d="M40 60h720" className="draw-line" data-shown={shown} pathLength={1} />
          <path
            d="M120 60c20-26 46-26 66 0-20 26-46 26-66 0z"
            className="draw-line"
            data-shown={shown}
            style={{ transitionDelay: "600ms" }}
            pathLength={1}
          />
          <path
            d="M400 34c14 10 14 42 0 52-14-10-14-42 0-52z"
            className="draw-line"
            data-shown={shown}
            style={{ transitionDelay: "900ms" }}
            pathLength={1}
          />
          <path
            d="M614 60c20-26 46-26 66 0-20 26-46 26-66 0z"
            className="draw-line"
            data-shown={shown}
            style={{ transitionDelay: "1200ms" }}
            pathLength={1}
          />
        </svg>

        <ol className="mt-4 grid gap-10 text-left sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 180}>
              <span className="font-display text-4xl text-gold">0{i + 1}</span>
              <h3 className="mt-3 text-xl">{s.title}</h3>
              <p className="mt-2 text-sm font-light leading-relaxed text-muted-foreground">
                {s.copy}
              </p>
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
    <Reveal as="article" delay={index * 130} className="group">
      <Link to="/product/$slug" params={{ slug: product.slug }} className="block">
        <div className="zoom-frame border border-gold/35 bg-card transition-shadow duration-700 group-hover:shadow-[var(--shadow-haveli)]">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            width={1280}
            height={1280}
            className="aspect-square w-full object-cover"
          />
        </div>
        <p className="mt-5 text-[0.6rem] uppercase tracking-[0.28em] text-muted-foreground">
          {form?.name}
        </p>
        <h3 className="mt-2 text-2xl">{product.name}</h3>
        <p className="mt-2 text-sm font-light leading-relaxed text-muted-foreground">
          {product.short}
        </p>
        <div className="mt-4 flex items-center justify-between">
          <span className="font-display text-xl text-maroon">{inr(product.price)}</span>
          <span className="border-b border-gold/60 pb-1 text-[0.65rem] uppercase tracking-[0.22em] text-maroon transition-colors duration-500 group-hover:border-maroon">
            Create Yours
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

export function ProductRail() {
  return (
    <section className="py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">The Kits</p>
            <h2 className="display-lg mt-4">Begin with one afternoon</h2>
          </div>
          <Link to="/shop" className="btn-outline-gold">
            View All Kits
          </Link>
        </Reveal>

        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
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
    <section className="haveli-wall py-24 md:py-32">
      <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 lg:grid-cols-[1.1fr_1fr] lg:gap-20 md:px-10">
        <Reveal className="zoom-frame border border-gold/40">
          <img
            src={gifting}
            alt="Maroon and deep green RangSa gift boxes with gold lotus foiling"
            loading="lazy"
            width={1600}
            height={1200}
            className="aspect-[4/3] w-full object-cover"
          />
        </Reveal>

        <Reveal delay={140}>
          <p className="eyebrow">Gifting</p>
          <h2 className="display-lg mt-4 max-w-sm">Give Something They Can Create.</h2>
          <p className="body-lede mt-6 max-w-md">
            Every kit arrives gift-ready — rigid box, gold-foiled lotus, handmade paper band and a
            blank card for your note.
          </p>

          <div className="mt-10 grid gap-px border border-border bg-border sm:grid-cols-2">
            {giftCategories.map((g) => (
              <div key={g.title} className="bg-background px-6 py-7">
                <h3 className={`text-xl ${giftAccent[g.accent]}`}>{g.title}</h3>
                <p className="mt-2 text-sm font-light leading-relaxed text-muted-foreground">
                  {g.copy}
                </p>
              </div>
            ))}
          </div>

          <Link to="/gifting" className="btn-royal mt-10">
            Explore Gifting
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
