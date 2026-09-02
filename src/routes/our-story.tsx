import { createFileRoute } from "@tanstack/react-router";
import hands from "@/assets/hands-creating.jpg";
import { Process, WhyRangSa } from "@/components/rangsa/Sections";
import { Reveal } from "@/components/rangsa/Reveal";
import { Lotus, VineRule } from "@/components/rangsa/Motifs";

const title = "Our Story — RangSa";
const description =
  "RangSa exists so Indian art forms stay in use, not only in memory. Learn why we turn heritage crafts into DIY experiences.";

export const Route = createFileRoute("/our-story")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: OurStory,
});

function OurStory() {
  return (
    <div className="page-top">
      <div className="container-page">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Our Story</p>
          <h1 className="display-xl mt-5">Heritage, kept in use.</h1>
          <VineRule className="mx-auto mt-8 h-4 w-40 text-gold" />
          <p className="body-lede mx-auto mt-8 max-w-xl">
            RangSa began with a simple observation: the art forms our grandmothers drew from memory
            are now something most of us only see in photographs.
          </p>
        </Reveal>

        <Reveal delay={120} className="zoom-frame arch mx-auto mt-16 max-w-3xl border border-border/70">
          <img
            src={hands}
            alt="A young artist painting Aipan patterns by hand"
            loading="lazy"
            width={1280}
            height={1600}
            className="aspect-[4/3] w-full object-cover"
          />
        </Reveal>

        <div className="mx-auto mt-20 grid max-w-4xl gap-12 md:grid-cols-2">
          <Reveal>
            <h2 id="philosophy" className="scroll-mt-32 text-3xl">Our Philosophy</h2>
            <p className="body-lede mt-5">
              Heritage survives when it is practised. So we don't sell finished artwork — we hand
              over the pigments, the guide lines and the story, and leave the making to you.
            </p>
          </Reveal>
          <Reveal delay={140}>
            <h2 className="text-3xl">How We Work</h2>
            <p className="body-lede mt-5">
              Each kit is developed with practising artists, tested by first-timers, and packed in
              India in small batches. Nothing plastic, nothing wasteful, nothing that pretends
              tradition is decoration.
            </p>
          </Reveal>
        </div>

        <Lotus className="mx-auto mt-16 h-7 w-12 text-gold" />
      </div>

      <WhyRangSa />
      <Process />
    </div>
  );
}
