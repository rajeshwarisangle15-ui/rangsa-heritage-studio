import { Link } from "@tanstack/react-router";
import { Reveal } from "./Reveal";
import { VineRule } from "./Motifs";

const steps = [
  {
    step: "Discover",
    copy: "Meet an art form you may never have heard of, and the people who painted it.",
  },
  {
    step: "Create",
    copy: "Open a kit with the pigments, brushes, surface and guide lines already inside.",
  },
  {
    step: "Carry forward",
    copy: "Keep what you made, gift it, or teach someone else to draw the same lines.",
  },
];

export function Discover() {
  return (
    <section className="section-y-tight">
      <div className="container-page">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">The RangSa Idea</p>
          <h2 className="display-lg mt-4">How much of India's art have we forgotten?</h2>
          <p className="mt-5 font-display text-2xl text-maroon/85">Let's bring one back.</p>
          <VineRule className="mt-7 h-4 w-36 text-gold" />
          <p className="body-note mt-6 max-w-lg">
            RangSa isn't selling a finished painting. Each kit is a way to discover a traditional
            Indian art form, make it with your own hands, and pass it on.
          </p>
        </Reveal>

        <ol className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.step} delay={i * 130}>
              <div className="group border-t border-border pt-6 transition-colors duration-500 hover:border-gold">
                <span className="font-display text-3xl text-gold">0{i + 1}</span>
                <h3 className="mt-3 text-xl">{s.step}</h3>
                <p className="body-note mt-2">{s.copy}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={200} className="mt-12">
          <Link
            to="/art-forms"
            className="border-b border-gold/50 pb-1 text-[0.7rem] uppercase tracking-[0.2em] text-maroon transition-colors duration-500 hover:border-maroon"
          >
            Start with an art form
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
