import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { artForms } from "@/lib/rangsa-data";
import { CuspedArch } from "./Motifs";
import { Reveal, useInView } from "./Reveal";

const accentRing: Record<string, string> = {
  maroon: "group-hover:border-maroon/60",
  royal: "group-hover:border-royal/60",
  forest: "group-hover:border-forest/60",
};

const accentGlow: Record<string, string> = {
  maroon: "from-maroon/45",
  royal: "from-royal/45",
  forest: "from-forest/45",
};

const accentText: Record<string, string> = {
  maroon: "text-maroon",
  royal: "text-royal",
  forest: "text-forest",
};

function ArtFormCard({ form, revealed, onReveal }: {
  form: (typeof artForms)[number];
  revealed: boolean;
  onReveal: () => void;
}) {
  const guardTouch = (e: React.MouseEvent) => {
    // On touch devices the first tap reveals the story instead of navigating.
    if (!revealed && typeof window !== "undefined" && window.matchMedia("(hover: none)").matches) {
      e.preventDefault();
      e.stopPropagation();
      onReveal();
    }
  };

  return (
    <div className="group flex h-full flex-col" onClick={onReveal}>
      <div
        data-revealed={revealed}
        className={`arch zoom-frame relative overflow-hidden border border-border/70 bg-card transition-all duration-300 group-hover:shadow-[var(--shadow-lift)] ${accentRing[form.accent]}`}
      >
        <img
          src={form.art}
          alt={`${form.name} artwork`}
          loading="lazy"
          width={1024}
          height={1280}
          className="aspect-[4/5] w-full object-cover opacity-90 saturate-[0.9] transition-all duration-500 group-hover:opacity-100 group-hover:saturate-100 sm:aspect-[3/4]"
        />
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${accentGlow[form.accent]} via-transparent to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-40`}
        />

        {/* story overlay — revealed on hover (desktop) or first tap (touch) */}
        <div
          data-revealed={revealed}
          className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/85 via-ink/60 to-transparent px-5 pb-24 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 data-[revealed=true]:opacity-100 sm:px-6 sm:pb-28"
        >
          <p className="body-note line-clamp-5 text-cream/85">{form.story}</p>
          <span className="mt-4 text-[0.6rem] uppercase tracking-[0.22em] text-cream">
            Discover the art form →
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <Link
            to="/collections/$slug"
            params={{ slug: form.slug }}
            onClick={guardTouch}
            className="relative z-10 inline-block border-b border-gold/60 pb-1 font-display text-2xl text-cream transition-colors duration-300 hover:border-cream sm:text-3xl"
          >
            {form.name}
          </Link>
          <p className="mt-2 text-[0.6rem] uppercase tracking-[0.26em] text-cream/70">
            {form.origin}
          </p>
        </div>

      </div>

      <div className="flex flex-1 flex-col">
        <p className="body-note mt-3 sm:mt-4 md:mt-6">{form.short}</p>
        <Link
          to="/collections/$slug"
          params={{ slug: form.slug }}
          onClick={guardTouch}
          className={`mt-auto pt-3 text-[0.65rem] uppercase tracking-[0.2em] ${accentText[form.accent]} opacity-70 transition-opacity duration-300 hover:opacity-100 sm:pt-4 md:pt-5`}
        >
          Explore this art form →
        </Link>
      </div>
    </div>
  );
}


export function HaveliGate() {
  const { ref, shown } = useInView<HTMLDivElement>(0.12);
  const [revealed, setRevealed] = useState<string | null>(null);


  return (
    <section className="relative overflow-hidden haveli-wall section-y" id="explore">
      {/* faint painted wall panels, kept clear of content */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-2/3 items-end justify-between px-10 opacity-[0.05] lg:flex">
        {Array.from({ length: 5 }).map((_, i) => (
          <CuspedArch key={i} className="h-full w-[14%] text-maroon" />
        ))}
      </div>

      <div ref={ref} className="container-page relative">
        <Reveal className="max-w-xl">
          <p className="eyebrow">Discover</p>
          <h2 className="display-lg mt-3 sm:mt-4">Three art forms, three stories</h2>
          <p className="body-note mt-3 max-w-md sm:mt-4 md:mt-5">
            Hover a card to read the story behind the art form — on a phone, tap once. Then follow
            its name to the kit that lets you create it yourself.
          </p>

        </Reveal>

        {/* Gate: three aligned doorways beneath one drawn gold arch */}
        <div className="relative mt-7 sm:mt-10 md:mt-16">
          <svg
            viewBox="0 0 1200 200"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute -top-5 left-0 h-10 w-full text-gold md:-top-8 md:h-20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          >
            <path
              d="M10 198V120C10 60 290 10 600 10s590 50 590 110v78"
              className="draw-line"
              data-shown={shown}
              pathLength={1}
            />
          </svg>

          <div className="scrollbar-none -mx-5 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto px-5 pb-2 sm:-mx-6 sm:gap-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:gap-10 md:overflow-visible md:px-0 md:pb-0">
            {artForms.map((form, i) => (
              <Reveal
                key={form.slug}
                delay={i * 160}
                className="min-w-[68%] snap-center sm:min-w-[52%] md:min-w-0"
              >
                <ArtFormCard
                  form={form}
                  revealed={revealed === form.slug}
                  onReveal={() => setRevealed(form.slug)}
                />

              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
