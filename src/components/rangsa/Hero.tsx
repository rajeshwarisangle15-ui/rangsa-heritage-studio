import { Link } from "@tanstack/react-router";
import wall from "@/assets/hero-wall.jpg";
import { trackPixelCustom } from "@/lib/pixel";
import heroCreating from "@/assets/hero-rangsa-creating.png.asset.json";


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

          <h1 className="display-xl mt-3 md:mt-4">
            Gateway to a
            <br />
            Forgotten Canvas
          </h1>

          <p className="mt-4 font-display text-[1.3rem] leading-snug text-foreground/85 sm:text-2xl md:mt-5 md:text-[1.65rem]">
            Discover India's traditional art forms — and create them yourself.
          </p>

          <p className="body-note mt-3 max-w-md md:mt-4">
            Everything you need to explore, learn and create traditional Indian art, brought
            together in one beautiful kit.
          </p>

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

          {/* the kit promise, in three words */}
          <ol className="mt-5 flex max-w-md items-center gap-3 border-t border-border/70 pt-3 text-[0.58rem] uppercase tracking-[0.2em] text-muted-foreground sm:mt-7 sm:gap-4 sm:pt-4 sm:text-[0.62rem] sm:tracking-[0.24em] md:mt-10 md:pt-5">
            <li className="text-maroon">Discover</li>
            <li aria-hidden="true" className="h-px flex-1 bg-gold/45" />
            <li className="text-maroon">Create</li>
            <li aria-hidden="true" className="h-px flex-1 bg-gold/45" />
            <li className="text-maroon">Finished art</li>
          </ol>
        </div>

        {/* Product image, held in a single arched aperture */}
        <div className="relative">
          <div className="arch zoom-frame relative overflow-hidden border border-border/70">
            <img
              src={heroCreating.url}
              alt="Hands painting a traditional Indian artwork of an elephant and peacocks with a fine brush, beside RangSa paint pots, brushes and the kit box"
              width={1417}
              height={1101}
              className="aspect-[5/4] w-full scale-110 object-cover object-[52%_58%] sm:aspect-[4/3] sm:object-center lg:max-h-[62vh]"
            />
          </div>
          <p className="mt-3 text-[0.65rem] uppercase tracking-[0.24em] text-muted-foreground md:mt-4">
            Everything in one kit · You create it
          </p>

        </div>
      </div>
    </section>
  );
}
