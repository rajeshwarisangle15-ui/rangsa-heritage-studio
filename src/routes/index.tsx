import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/rangsa/Hero";
import { HaveliGate } from "@/components/rangsa/HaveliGate";
import { Discover } from "@/components/rangsa/Discover";
import { Process, ProductRail, Storytelling } from "@/components/rangsa/Sections";

const title = "RangSa — DIY Indian Art Kits | Colours of Heritage";
const description =
  "DIY Indian art kits: discover traditional art forms — Aipan, Mandala and Gond — and create them yourself with everything included in one kit.";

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
      <Discover />
      <HaveliGate />
      <Storytelling />
      <ProductRail />
      <Process />
    </>
  );
}
