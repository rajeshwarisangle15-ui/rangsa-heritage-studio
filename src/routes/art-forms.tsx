import { createFileRoute, Link } from "@tanstack/react-router";
import { artForms } from "@/lib/rangsa-data";
import { Reveal } from "@/components/rangsa/Reveal";
import { Lotus, VineRule } from "@/components/rangsa/Motifs";

const title = "Art Forms — Aipan, Mandala & Gond | RangSa";
const description =
  "Three living Indian art forms and the stories behind them: Aipan from Uttarakhand, the Mandala, and Gond art from Madhya Pradesh.";

export const Route = createFileRoute("/art-forms")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: ArtFormsPage,
});

const accentText: Record<string, string> = {
  maroon: "text-maroon",
  royal: "text-royal",
  forest: "text-forest",
};

function ArtFormsPage() {
  return (
    <div className="pt-36">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">Our Art</p>
          <h1 className="display-lg mt-4">Three forms, opened like a book</h1>
          <VineRule className="mt-7 h-4 w-36 text-gold" />
        </Reveal>
      </div>

      <div className="mt-20 space-y-24 md:space-y-32">
        {artForms.map((form, i) => (
          <section key={form.slug} className={i % 2 === 1 ? "haveli-wall py-20 md:py-28" : ""}>
            <div
              className={`mx-auto grid max-w-[1400px] items-center gap-12 px-5 md:grid-cols-2 md:gap-20 md:px-10 ${
                i % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
              }`}
            >
              <Reveal className="zoom-frame arch border border-gold/40">
                <img
                  src={form.art}
                  alt={`${form.name} artwork`}
                  loading="lazy"
                  width={1024}
                  height={1280}
                  className="aspect-[4/5] w-full object-cover"
                />
              </Reveal>

              <Reveal delay={120}>
                <p className={`eyebrow ${accentText[form.accent]}`}>{form.origin}</p>
                <h2 className="display-lg mt-4">{form.name}</h2>
                <p className="body-lede mt-6 max-w-md">{form.story}</p>
                <Lotus className="mt-8 h-6 w-10 text-gold" />
                <div className="mt-8">
                  <Link
                    to="/collections/$slug"
                    params={{ slug: form.slug }}
                    className="btn-outline-gold"
                  >
                    Explore Collection
                  </Link>
                </div>
              </Reveal>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
