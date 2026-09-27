import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import wall from "@/assets/hero-wall.jpg";
import { trackPixelCustom } from "@/lib/pixel";
import heroCreating from "@/assets/hero-rangsa-creating.png.asset.json";

const HEADLINES: [string, string][] = [
  ["Gateway to a", "Forgotten Canvas"],
  ["Art for Everyone,", "From Beginner to Pro"],
];


function RotatingHeadline() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let swap: ReturnType<typeof setTimeout> | undefined;
    const id = setInterval(() => {
      // A short crossfade keeps the rhythm natural without leaving the headline blank for long.
      setVisible(false);
      swap = setTimeout(() => {
        setIndex((i) => (i + 1) % HEADLINES.length);
        setVisible(true);
      }, 550);
    }, 4000);
    return () => {
      clearInterval(id);
      if (swap) clearTimeout(swap);
    };
  }, []);

  const [line1, line2] = HEADLINES[index] ?? HEADLINES[0]!;

  return (
    <h1
      aria-live="off"
      className={`display-xl mt-3 transition-[opacity,transform] md:mt-4 md:text-[clamp(2.6rem,4.8vw,4.3rem)] ${
        visible
          ? "translate-y-0 opacity-100 duration-700 ease-out"
          : "translate-y-0.5 opacity-0 duration-500 ease-in-out"
      }`}
    >
      <span className="block md:whitespace-nowrap">{line1}</span>
      <span className="block md:whitespace-nowrap">{line2}</span>
    </h1>
  );
}

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      {/* faint haveli wall, kept as texture only */}
      <img
        src={wall}
        alt=""
        width={1920}
        height={1280}
        className="absolute inset-0 -z-10 h-full w-full object-cover opacity-[0.22]"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/80 via-background/85 to-background" />

      <div className="container-page grid items-center gap-5 pb-8 pt-[7rem] sm:gap-7 sm:pb-10 sm:pt-[7.5rem] md:gap-14 md:pb-16 md:pt-40 lg:min-h-[100svh] lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:pb-10 lg:pt-36">
        {/* Copy column — left aligned, editorial hierarchy */}
        <div className="max-w-xl">
          <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="h-px w-8 bg-gold/70" aria-hidden="true" />
            DIY Indian Art Kits
          </p>

          <RotatingHeadline />


          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-6 sm:gap-x-8 sm:gap-y-4 md:mt-8">
            <Link
              to="/shop"
              onClick={() => trackPixelCustom("ExploreShop", { source: "hero" })}
              className="btn-royal transition-transform hover:-translate-y-0.5"
            >
              Explore Art Kits
            </Link>
            <Link
              to="/art-forms"
              className="border-b border-gold/50 pb-1 text-[0.7rem] uppercase tracking-[0.2em] text-maroon transition-colors duration-500 hover:border-maroon"
            >
              Discover the art forms
            </Link>
          </div>
        </div>

        {/* Product image, held in a single arched aperture */}
        <div className="relative">
          <div className="arch zoom-frame relative overflow-hidden border border-border/70">
            <img
              src={heroCreating.url}
              alt="Hands painting a traditional Indian artwork of an elephant and peacocks with a fine brush, beside RangSa paint pots, brushes and the kit box"
              width={1417}
              height={1101}
              className="aspect-[1417/1101] w-full scale-100 object-contain object-center"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
