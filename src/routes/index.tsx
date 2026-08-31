import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/rangsa/Hero";
import { HaveliGate } from "@/components/rangsa/HaveliGate";
import {
  Gifting,
  Process,
  ProductRail,
  Storytelling,
  WhyRangSa,
} from "@/components/rangsa/Sections";

const title = "RangSa — Bringing Colours of Heritage";
const description =
  "Traditional Indian art, reimagined as something you can create yourself. Premium DIY kits in Aipan, Mandala and Gond.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <Hero />
      <HaveliGate />
      <Storytelling />
      <ProductRail />
      <WhyRangSa />
      <Process />
      <Gifting />
    </>
  );
}
