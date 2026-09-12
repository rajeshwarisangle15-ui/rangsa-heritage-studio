import { Link } from "@tanstack/react-router";
import { Instagram } from "lucide-react";
import logoAsset from "@/assets/rangsa-logo-v2.png.asset.json";
import strip from "@/assets/footer-motif-strip.png";
import { artForms } from "@/lib/rangsa-data";
import { site, whatsappLink } from "@/lib/site";

const logo = logoAsset.url;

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
              DIY Indian art kits — discover a traditional art form, create it yourself, and keep
              what you make.
            </p>
            <p className="mt-6 text-[0.62rem] uppercase tracking-[0.22em] text-muted-foreground">
              {site.location}
            </p>
            <a
              href={site.instagram}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-4 inline-flex items-center gap-2 text-sm font-light text-maroon transition-colors hover:text-terracotta"
            >
              <Instagram className="h-4 w-4 text-gold" strokeWidth={1.2} />
              {site.instagramHandle}
            </a>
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
              <li>
                <Link to="/terms" className="footer-link">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="eyebrow">Art Kits</h4>
            <ul className="mt-5 space-y-3">
              {artForms.map((f) => (
                <li key={f.slug}>
                  <Link
                    to="/collections/$slug"
                    params={{ slug: f.slug }}
                    className="footer-link"
                  >
                    {f.name} Kits
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/shop" className="footer-link">
                  All Art Kits
                </Link>
              </li>
              <li>
                <Link to="/gifting" className="footer-link">
                  Corporate Gifting
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="eyebrow">Connect</h4>
            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href={site.instagram}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="footer-link"
                >
                  Instagram
                </a>
              </li>
              <li>
                <Link to="/contact" className="footer-link">
                  Contact
                </Link>
              </li>
              {site.email && (
                <li>
                  <a href={`mailto:${site.email}`} className="footer-link">
                    {site.email}
                  </a>
                </li>
              )}
              {site.whatsapp && (
                <li>
                  <a
                    href={whatsappLink()}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="footer-link"
                  >
                    WhatsApp {site.whatsappDisplay}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-14 border-t border-border/70 pt-6 pb-10">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="font-display text-xl text-maroon">Bringing Colours of Heritage</p>
            <p className="text-center text-[0.62rem] uppercase tracking-[0.22em] text-muted-foreground sm:text-right">
              Pre-orders open · COD available · © 2026 RangSa
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
