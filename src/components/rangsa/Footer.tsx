import { Link } from "@tanstack/react-router";
import { Instagram } from "lucide-react";
import logo from "@/assets/rangsa-logo.png";
import strip from "@/assets/footer-motif-strip.png";
import { artForms } from "@/lib/rangsa-data";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="relative mt-4 haveli-wall">
      <div className="container-page">
        {/* hand-illustrated folk-art border */}
        <div className="overflow-hidden pt-14">
          <img
            src={strip}
            alt=""
            loading="lazy"
            width={1920}
            height={512}
            className="mx-auto h-20 w-full max-w-5xl object-contain opacity-80 md:h-28"
          />
        </div>
        <div className="gold-rule" />

        <div className="grid gap-x-10 gap-y-12 pt-14 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <img
              src={logo}
              alt="RangSa emblem"
              loading="lazy"
              width={1024}
              height={1024}
              className="h-14 w-auto"
            />
            <p className="mt-4 font-display text-3xl text-maroon">RangSa</p>
            <p className="mt-4 max-w-xs text-sm font-light leading-relaxed text-muted-foreground">
              Traditional Indian art forms, reimagined as DIY experiences you can learn, make and
              keep.
            </p>
          </div>

          <div className="lg:col-span-3">
            <h4 className="eyebrow">About RangSa</h4>
            <ul className="mt-5 space-y-3">
              <li>
                <Link to="/our-story" className="footer-link">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/art-forms" className="footer-link">
                  Our Art
                </Link>
              </li>
              <li>
                <Link to="/our-story" hash="philosophy" className="footer-link">
                  Our Philosophy
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="eyebrow">Explore</h4>
            <ul className="mt-5 space-y-3">
              {artForms.map((f) => (
                <li key={f.slug}>
                  <Link
                    to="/collections/$slug"
                    params={{ slug: f.slug }}
                    className="footer-link"
                  >
                    {f.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/shop" className="footer-link">
                  All Collections
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="eyebrow">Connect</h4>
            <ul className="mt-5 space-y-3">
              {["Instagram", "Pinterest", "Email"].map((s) => (
                <li key={s}>
                  <a href="#" className="footer-link">
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 border-t border-border/70 pt-6 pb-10">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="font-display text-xl text-maroon">Bringing Colours of Heritage</p>
            <p className="text-[0.62rem] uppercase tracking-[0.22em] text-muted-foreground">
              © 2026 RangSa. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
