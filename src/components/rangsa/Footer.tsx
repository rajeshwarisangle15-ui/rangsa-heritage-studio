import { Link } from "@tanstack/react-router";
import logo from "@/assets/rangsa-logo.png";
import { FooterBorder } from "./Motifs";

const columns = [
  {
    title: "About RangSa",
    items: [
      { label: "Our Story", to: "/our-story" },
      { label: "Our Art", to: "/art-forms" },
      { label: "Our Philosophy", to: "/our-story" },
    ],
  },
  {
    title: "Explore",
    items: [
      { label: "Aipan", to: "/collections/aipan" },
      { label: "Mandala", to: "/collections/mandala" },
      { label: "Gond", to: "/collections/gond" },
      { label: "All Collections", to: "/shop" },
    ],
  },
  {
    title: "Help",
    items: [
      { label: "Shipping", to: "/shop" },
      { label: "Returns", to: "/shop" },
      { label: "FAQs", to: "/shop" },
      { label: "Contact Us", to: "/our-story" },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="relative mt-24 haveli-wall">
      <div className="mx-auto max-w-[1400px] px-5 pt-14 md:px-10">
        <FooterBorder />

        <div className="grid gap-12 pt-14 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <img
              src={logo}
              alt="RangSa emblem"
              loading="lazy"
              width={1024}
              height={1024}
              className="h-20 w-auto"
            />
            <p className="mt-5 max-w-xs text-sm font-light leading-relaxed text-muted-foreground">
              Traditional Indian art forms, reimagined as DIY experiences you can learn, make and keep.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="eyebrow">{col.title}</h4>
              <ul className="mt-5 space-y-3">
                {col.items.map((it) => (
                  <li key={it.label}>
                    <Link
                      to={it.to}
                      className="text-sm font-light text-foreground/75 transition-colors hover:text-maroon"
                    >
                      {it.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="eyebrow">Connect</h4>
            <ul className="mt-5 space-y-3">
              {["Instagram", "Pinterest", "Email"].map((s) => (
                <li key={s}>
                  <a
                    href="#"
                    className="text-sm font-light text-foreground/75 transition-colors hover:text-maroon"
                  >
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="gold-rule mt-14" />

        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="font-display text-2xl text-maroon">Bringing Colours of Heritage</p>
          <p className="text-[0.65rem] uppercase tracking-[0.24em] text-muted-foreground">
            © 2026 RangSa. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
