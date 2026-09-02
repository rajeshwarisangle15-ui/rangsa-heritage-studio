import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import logo from "@/assets/rangsa-logo.png";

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
          ? "border-b border-border/70 bg-background/95 shadow-[0_10px_30px_-30px_var(--maroon)] backdrop-blur-md"
          : "border-b border-transparent bg-background/45 backdrop-blur-sm"
      }`}
    >
      <nav className="container-page grid h-20 grid-cols-[auto_1fr_auto] items-center gap-6">
        <Link to="/" className="flex items-center gap-3" aria-label="RangSa home">
          <img
            src={logo}
            alt="RangSa emblem"
            width={1024}
            height={1024}
            className="h-11 w-auto shrink-0"
          />
          <span className="hidden min-w-0 flex-col leading-none sm:flex">
            <span className="font-display text-2xl leading-none tracking-wide text-maroon">
              RangSa
            </span>
            <span className="mt-1.5 text-[0.55rem] uppercase tracking-[0.26em] text-muted-foreground">
              Colours of Heritage
            </span>
          </span>
        </Link>

        <ul className="hidden items-center justify-center gap-10 lg:flex">
          {links.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className="group relative block py-2 text-[0.7rem] uppercase tracking-[0.2em] text-foreground/80 transition-colors hover:text-maroon"
                activeProps={{ className: "text-maroon" }}
                activeOptions={{ exact: l.to === "/" }}
              >
                {l.label}
                <span className="absolute -bottom-0.5 left-1/2 h-px w-0 -translate-x-1/2 bg-gold transition-all duration-500 group-hover:w-full" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-end gap-1 sm:gap-2">
          <button
            type="button"
            aria-label="Search"
            className="grid h-10 w-10 place-items-center text-maroon/80 transition-colors hover:text-maroon"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.2} />
          </button>
          <button
            type="button"
            aria-label="Account"
            className="hidden h-10 w-10 place-items-center text-maroon/80 transition-colors hover:text-maroon sm:grid"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.2} />
          </button>
          <button
            type="button"
            aria-label="Cart"
            className="relative grid h-10 w-10 place-items-center text-maroon/80 transition-colors hover:text-maroon"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.2} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-terracotta" />
          </button>
          <button
            type="button"
            aria-label="Menu"
            onClick={() => setOpen(true)}
            className="grid h-10 w-10 place-items-center text-maroon lg:hidden"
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
        <div className="container-page flex h-20 items-center justify-between">
          <span className="font-display text-2xl text-maroon">RangSa</span>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="grid h-10 w-10 place-items-center text-maroon"
          >
            <X className="h-5 w-5" strokeWidth={1.2} />
          </button>
        </div>
        <ul className="container-page mt-6">
          {links.map((l) => (
            <li key={l.to} className="border-b border-border/70">
              <Link
                to={l.to}
                onClick={() => setOpen(false)}
                className="block py-5 font-display text-3xl text-maroon"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="container-page mt-10 text-[0.6rem] uppercase tracking-[0.26em] text-muted-foreground">
          Bringing Colours of Heritage
        </p>
      </div>
    </header>
  );
}
