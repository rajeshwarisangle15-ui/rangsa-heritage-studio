import { Link } from "@tanstack/react-router";
import { artForms } from "@/lib/rangsa-data";
import { CuspedArch, Lotus, PeacockFeather } from "./Motifs";
import { Reveal, useInView } from "./Reveal";

const accentRing: Record<string, string> = {
  maroon: "group-hover:border-maroon/70",
  royal: "group-hover:border-royal/70",
  forest: "group-hover:border-forest/70",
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

export function HaveliGate() {
  const { ref, shown } = useInView<HTMLDivElement>(0.12);

  return (
    <section className="relative overflow-hidden haveli-wall py-24 md:py-36" id="explore">
      {/* faint painted wall panels */}
      <div className="pointer-events-none absolute inset-0 flex items-end justify-between px-4 opacity-[0.07] md:px-16">
        {Array.from({ length: 5 }).map((_, i) => (
          <CuspedArch key={i} className="h-[70%] w-[16%] text-maroon" />
        ))}
      </div>

      <div ref={ref} className="relative mx-auto max-w-[1400px] px-5 md:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">The Haveli</p>
          <h2 className="display-lg mt-4">Explore Our Art</h2>
          <p className="body-lede mx-auto mt-5 max-w-lg">
            Step through the gate. Each doorway opens into a different room of the haveli — a
            different art form, a different way of making.
          </p>
          <div className="mx-auto mt-8 flex w-40 items-center justify-center">
            <Lotus className="h-6 w-10 text-gold" />
          </div>
        </Reveal>

        {/* Gate: three doorways under one gold linework arch */}
        <div className="relative mt-16 md:mt-24">
          <svg
            viewBox="0 0 1200 420"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 left-0 h-24 w-full text-gold md:h-36"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path
              d="M20 418V240C20 120 280 20 600 20s580 100 580 220v178"
              className="draw-line"
              data-shown={shown}
              pathLength={1}
            />
            <path
              d="M60 418V250C60 148 300 60 600 60s540 88 540 190v168"
              className="draw-line"
              data-shown={shown}
              pathLength={1}
              style={{ transitionDelay: "400ms" }}
              opacity={0.55}
            />
          </svg>

          <div className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-3 md:gap-10 md:overflow-visible md:px-0 md:pb-0">
            {artForms.map((form, i) => (
              <Reveal
                key={form.slug}
                delay={i * 160}
                className="min-w-[78%] snap-center md:min-w-0"
              >
                <Link
                  to="/collections/$slug"
                  params={{ slug: form.slug }}
                  className={`group relative block ${i === 1 ? "md:-mt-10" : ""}`}
                >
                  <div
                    className={`arch zoom-frame relative overflow-hidden border border-gold/40 bg-card transition-all duration-700 group-hover:shadow-[var(--shadow-lift)] ${accentRing[form.accent]}`}
                  >
                    <div className="aspect-[3/4.4]">
                      <img
                        src={form.art}
                        alt={`${form.name} artwork`}
                        loading="lazy"
                        width={1024}
                        height={1280}
                        className="h-full w-full object-cover opacity-90 saturate-[0.85] transition-all duration-1000 group-hover:opacity-100 group-hover:saturate-100"
                      />
                    </div>
                    {/* doorway illumination */}
                    <div
                      className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${accentGlow[form.accent]} via-transparent to-transparent opacity-70 transition-opacity duration-700 group-hover:opacity-30`}
                    />
                    <div className="pointer-events-none absolute inset-3 arch border border-cream/25 transition-colors duration-700 group-hover:border-cream/60" />
                    <div className="absolute inset-x-0 bottom-0 p-6 text-center">
                      <p className="font-display text-3xl text-cream md:text-4xl">{form.name}</p>
                      <p className="mt-1 text-[0.6rem] uppercase tracking-[0.28em] text-cream/70">
                        {form.origin}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 text-center">
                    <p className="mx-auto max-w-xs text-sm font-light leading-relaxed text-muted-foreground">
                      {form.short}
                    </p>
                    <span
                      className={`mt-4 inline-block text-[0.65rem] uppercase tracking-[0.24em] ${accentText[form.accent]} opacity-70 transition-opacity duration-500 group-hover:opacity-100`}
                    >
                      Enter the room
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          <div className="pointer-events-none absolute -left-4 top-1/3 hidden lg:block">
            <PeacockFeather className="h-28 w-8 text-forest/30" />
          </div>
          <div className="pointer-events-none absolute -right-4 top-1/3 hidden lg:block">
            <PeacockFeather className="h-28 w-8 -scale-x-100 text-royal/30" />
          </div>
        </div>
      </div>
    </section>
  );
}
