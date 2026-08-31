import { Link } from "@tanstack/react-router";
import logo from "@/assets/rangsa-logo.png";
import wall from "@/assets/hero-wall.jpg";
import { Lotus, PeacockFeather, VineRule } from "./Motifs";

export function Hero() {
  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden pt-28 pb-20 md:pt-36">
      <img
        src={wall}
        alt=""
        width={1920}
        height={1280}
        className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/85 via-background/70 to-background" />

      <div className="mx-auto max-w-[1100px] px-5 text-center md:px-10">
        {/* Arched frame */}
        <div className="relative mx-auto max-w-3xl">
          <div className="arch border border-gold/45 bg-background/55 px-6 pb-14 pt-12 backdrop-blur-[2px] md:px-16 md:pb-20 md:pt-16">
            <div className="pointer-events-none absolute inset-3 arch border border-gold/25" />

            <img
              src={logo}
              alt="RangSa — a gold R framed by peacocks and a lotus"
              width={1024}
              height={1024}
              className="mx-auto h-32 w-auto md:h-44"
            />
            <p className="mt-6 font-display text-5xl tracking-wide text-maroon md:text-6xl">RangSa</p>
            <p className="mt-3 text-[0.65rem] uppercase tracking-[0.34em] text-muted-foreground">
              Bringing Colours of Heritage
            </p>

            <VineRule className="mx-auto mt-8 h-4 w-40 text-gold" />

            <h1 className="display-xl mt-8">
              Create. Discover.
              <br />
              Carry India Forward.
            </h1>

            <p className="body-lede mx-auto mt-7 max-w-xl">
              Traditional Indian art, reimagined as something you can create yourself.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link to="/shop" className="btn-royal w-full sm:w-auto">
                Explore the Art
              </Link>
              <Link to="/our-story" className="btn-outline-gold w-full sm:w-auto">
                Discover RangSa
              </Link>
            </div>
          </div>

          <Lotus className="mx-auto mt-8 h-7 w-12 text-gold" />
        </div>
      </div>

      <PeacockFeather className="pointer-events-none absolute left-6 top-1/3 hidden h-40 w-10 text-forest/25 lg:block" />
      <PeacockFeather className="pointer-events-none absolute right-6 top-1/2 hidden h-40 w-10 -scale-x-100 text-royal/25 lg:block" />
    </section>
  );
}
