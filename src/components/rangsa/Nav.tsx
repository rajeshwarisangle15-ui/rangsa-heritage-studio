import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import logo from "@/assets/rangsa-logo.png";
import { VineRule } from "./Motifs";

const links = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Art Forms", to: "/art-forms" },
  { label: "Our Story", to: "/our-story" },
  { label: "Gifting", to: "/gifting" },
] as const;

export function Nav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ${
        solid
          ? "border-b border-border bg-background/95 shadow-[0_10px_30px_-28px_var(--maroon)] backdrop-blur-md"
          : "border-b border-transparent bg-background/40 backdrop-blur-sm"
      }`}
    >
      <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-3 md:px-10">
        <Link to="/" className="flex items-center gap-3" aria-label="RangSa home">
          <img
            src={logo}
            alt="RangSa emblem"
            width={1024}
            height={1024}
            className={`w-auto transition-all duration-700 ${solid ? "h-9" : "h-12"}`}
          />
          <span className="hidden flex-col leading-none sm:flex">
            <span className="font-display text-2xl tracking-wide text-maroon">RangSa</span>
            <span className="mt-1 text-[0.55rem] uppercase tracking-[0.3em] text-muted-foreground">
              Colours of Heritage
            </span>
          </span>
        </Link>

        <ul className="hidden items-center gap-9 lg:flex">
          {links.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className="group relative text-[0.7rem] uppercase tracking-[0.22em] text-foreground/80 transition-colors hover:text-maroon"
                activeProps={{ className: "text-maroon" }}
                activeOptions={{ exact: l.to === "/" }}
              >
                {l.label}
                <span className="absolute -bottom-2 left-1/2 h-px w-0 -translate-x-1/2 bg-gold transition-all duration-500 group-hover:w-full" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1 sm:gap-3">
          <button
            type="button"
            aria-label="Search"
            className="p-2 text-maroon/80 transition-colors hover:text-maroon"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.2} />
          </button>
          <button
            type="button"
            aria-label="Account"
            className="hidden p-2 text-maroon/80 transition-colors hover:text-maroon sm:block"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.2} />
          </button>
          <button
            type="button"
            aria-label="Cart"
            className="relative p-2 text-maroon/80 transition-colors hover:text-maroon"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.2} />
            <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-terracotta" />
          </button>
          <button
            type="button"
            aria-label="Menu"
            onClick={() => setOpen(true)}
            className="p-2 text-maroon lg:hidden"
          >
            <Menu className="h-5 w-5" strokeWidth={1.2} />
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-50 haveli-wall transition-all duration-500 lg:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4">
          <span className="font-display text-2xl text-maroon">RangSa</span>
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="p-2 text-maroon">
            <X className="h-5 w-5" strokeWidth={1.2} />
          </button>
        </div>
        <VineRule className="mx-6 h-4 text-gold" />
        <ul className="mt-8 space-y-1 px-8">
          {links.map((l, i) => (
            <li key={l.to} className="border-b border-border/60">
              <Link
                to={l.to}
                onClick={() => setOpen(false)}
                className="block py-5 font-display text-3xl text-maroon"
                style={{ transitionDelay: `${i * 40}ms` }}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 px-8 text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">
          Bringing Colours of Heritage
        </p>
      </div>
    </header>
  );
}
