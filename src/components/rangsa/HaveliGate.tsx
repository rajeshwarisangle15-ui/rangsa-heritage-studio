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

function ArtFormCard({ form, flipped, onFlip }: {
  form: (typeof artForms)[number];
  flipped: boolean;
  onFlip: () => void;
}) {
  return (
    <div className="group flex h-full flex-col">
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={`Flip the ${form.name} card`}
        onClick={onFlip}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onFlip();
          }
        }}
        className="flip-scene cursor-pointer outline-none"
      >
        <div className="flip-inner" data-flipped={flipped}>
          {/* front */}
          <div
            className={`flip-face arch zoom-frame relative overflow-hidden border border-border/70 bg-card transition-all duration-700 group-hover:shadow-[var(--shadow-lift)] ${accentRing[form.accent]}`}
          >
            <img
              src={form.art}
              alt={`${form.name} artwork`}
              loading="lazy"
              width={1024}
              height={1280}
              className="aspect-[3/4] w-full object-cover opacity-90 saturate-[0.9] transition-all duration-1000 group-hover:opacity-100 group-hover:saturate-100"
            />
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${accentGlow[form.accent]} via-transparent to-transparent opacity-70 transition-opacity duration-700 group-hover:opacity-30`}
            />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <Link
                to="/collections/$slug"
                params={{ slug: form.slug }}
                onClick={(e) => e.stopPropagation()}
                className="inline-block border-b border-gold/60 pb-1 font-display text-3xl text-cream transition-colors duration-500 hover:border-cream"
              >
                {form.name}
              </Link>
              <p className="mt-2 text-[0.6rem] uppercase tracking-[0.26em] text-cream/70">
                {form.origin}
              </p>
            </div>
          </div>

          {/* back */}
          <div className="flip-face flip-back arch flex flex-col justify-center border border-gold/35 bg-parchment p-8">
            <Link
              to="/collections/$slug"
              params={{ slug: form.slug }}
              onClick={(e) => e.stopPropagation()}
              className={`inline-block self-start border-b border-gold/60 pb-1 font-display text-3xl transition-colors duration-500 ${accentText[form.accent]} hover:border-current`}
            >
              {form.name}
            </Link>
            <p className="mt-2 text-[0.6rem] uppercase tracking-[0.26em] text-muted-foreground">
              {form.origin}
            </p>
            <p className="body-note mt-6">{form.story}</p>
            <span className="mt-8 text-[0.6rem] uppercase tracking-[0.22em] text-muted-foreground/70">
              Click the name to create this art
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        <p className="body-note mt-6">{form.short}</p>
        <span
          className={`mt-auto pt-5 text-[0.65rem] uppercase tracking-[0.2em] ${accentText[form.accent]} opacity-70`}
        >
          {flipped ? "Explore this art form →" : "Discover the story"}
        </span>
      </div>
    </div>
  );
}

export function HaveliGate() {
  const { ref, shown } = useInView<HTMLDivElement>(0.12);
  const [flipped, setFlipped] = useState<string | null>(null);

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
          <h2 className="display-lg mt-4">Three art forms, three stories</h2>
          <p className="body-note mt-5 max-w-md">
            Click a card to read the story behind the art form. Click its name to see the kit that
            lets you create it yourself.
          </p>
        </Reveal>

        {/* Gate: three aligned doorways beneath one drawn gold arch */}
        <div className="relative mt-16">
          <svg
            viewBox="0 0 1200 200"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 left-0 h-16 w-full text-gold md:h-20"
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

          <div className="scrollbar-none -mx-6 flex snap-x snap-mandatory items-stretch gap-6 overflow-x-auto px-6 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-10 md:overflow-visible md:px-0 md:pb-0">
            {artForms.map((form, i) => (
              <Reveal
                key={form.slug}
                delay={i * 160}
                className="min-w-[76%] snap-center sm:min-w-[52%] md:min-w-0"
              >
                <ArtFormCard
                  form={form}
                  flipped={flipped === form.slug}
                  onFlip={() => setFlipped((c) => (c === form.slug ? null : form.slug))}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
