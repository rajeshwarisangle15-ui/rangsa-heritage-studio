import { Link } from "@tanstack/react-router";
import wall from "@/assets/hero-wall.jpg";
import materials from "@/assets/hero-materials.jpg";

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

      <div className="container-page grid items-center gap-10 pb-14 pt-28 md:gap-14 md:pb-16 md:pt-32 lg:min-h-[100svh] lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:pb-10 lg:pt-28">
        {/* Copy column — left aligned, editorial hierarchy */}
        <div className="max-w-xl">
          <p className="eyebrow">DIY Indian Art Kits</p>

          <h1 className="display-xl mt-4">
            Gateway to a
            <br />
            Forgotten Canvas
          </h1>

          <p className="mt-5 font-display text-2xl leading-snug text-foreground/85 md:text-[1.65rem]">
            DIY art kits inspired by India's forgotten art forms.
          </p>

          <p className="body-note mt-4 max-w-md">
            Everything you need to learn, create and bring traditional Indian art into your own
            space.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link to="/shop" className="btn-royal">
              Explore Art Kits
            </Link>
            <Link
              to="/our-story"
              className="border-b border-gold/50 pb-1 text-[0.7rem] uppercase tracking-[0.2em] text-maroon transition-colors duration-500 hover:border-maroon"
            >
              Discover RangSa
            </Link>
          </div>
        </div>

        {/* Product image, held in a single arched aperture */}
        <div className="relative">
          <div className="arch zoom-frame relative overflow-hidden border border-border/70">
            <img
              src={materials}
              alt="An artisan's workspace — natural mineral pigments, fine brushes, handmade paper and carved wood on cream linen"
              width={1280}
              height={1600}
              className="aspect-[4/5] max-h-[52vh] w-full object-cover lg:max-h-[58vh]"
            />
          </div>
          <p className="mt-4 text-[0.65rem] uppercase tracking-[0.24em] text-muted-foreground">
            Pigments · Paper · Craft
          </p>
        </div>
      </div>
    </section>
  );
}
