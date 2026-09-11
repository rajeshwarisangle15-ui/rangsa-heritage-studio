import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Instagram, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import logoAsset from "@/assets/rangsa-logo-full.jpg.asset.json";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { site } from "@/lib/site";
import { AnnouncementBar } from "./AnnouncementBar";

const links = [
  { label: "Art Kits", to: "/shop" },
  { label: "Art Forms", to: "/art-forms" },
  { label: "Gifting", to: "/gifting" },
  { label: "Our Story", to: "/our-story" },
  { label: "Contact", to: "/contact" },
] as const;

export function Nav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { user, displayName } = useAuth();
  const { count, setOpen: setCartOpen } = useCart();

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearchOpen(false);
    setOpen(false);
    navigate({ to: "/search", search: { q } });
  };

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
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ${
          solid
            ? "border-b border-border/70 bg-background/95 shadow-[0_10px_30px_-30px_var(--maroon)] backdrop-blur-md"
            : "border-b border-transparent bg-background/45 backdrop-blur-sm"
        }`}
      >
        <AnnouncementBar />
        <nav className="container-page grid h-[4.5rem] grid-cols-[auto_1fr_auto] items-center gap-4 sm:h-20 sm:gap-6">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-3 py-1 pr-2"
            aria-label="RangSa home"
          >
            <img
              src={logo}
              alt="RangSa — bringing colours of heritage"
              width={1024}
              height={1024}
              className="h-10 w-auto shrink-0 object-contain sm:h-12"
            />
            <span className="hidden min-w-0 flex-col leading-none sm:flex">
              <span className="font-display text-2xl leading-none tracking-wide text-maroon">
                RangSa
              </span>
              <span className="mt-1.5 text-[0.55rem] uppercase tracking-[0.26em] text-muted-foreground">
                DIY Indian Art Kits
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
                  activeOptions={{ exact: false }}
                >
                  {l.label}
                  <span className="absolute -bottom-0.5 left-1/2 h-px w-0 -translate-x-1/2 bg-gold transition-all duration-500 group-hover:w-full" />
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center justify-end gap-1 sm:gap-2">
            <a
              href={site.instagram}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="RangSa on Instagram"
              className="hidden h-10 w-10 place-items-center text-maroon/80 transition-colors hover:text-maroon lg:grid"
            >
              <Instagram className="h-[18px] w-[18px]" strokeWidth={1.2} />
            </a>
            <button
              type="button"
              aria-label="Search"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((v) => !v)}
              className="grid h-10 w-10 place-items-center text-maroon/80 transition-colors hover:text-maroon"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.2} />
            </button>
            <Link
              to={user ? "/account" : "/auth"}
              aria-label={user ? `Account — ${displayName}` : "Sign in"}
              className="hidden h-10 w-10 place-items-center text-maroon/80 transition-colors hover:text-maroon sm:grid"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.2} />
            </Link>
            <button
              type="button"
              aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
              onClick={() => setCartOpen(true)}
              className="relative grid h-10 w-10 place-items-center text-maroon/80 transition-colors hover:text-maroon"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.2} />
              {count > 0 && (
                <span className="absolute -right-0.5 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-terracotta px-1 text-[0.55rem] font-medium leading-none text-background">
                  {count}
                </span>
              )}
            </button>
            <button
              type="button"
              aria-label="Menu"
              onClick={() => setOpen(true)}
              className="ml-1 grid h-10 w-10 place-items-center text-maroon lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.2} />
            </button>
          </div>
        </nav>

        {/* Search bar */}
        <div
          className={`overflow-hidden border-border/70 bg-background/95 backdrop-blur-md transition-all duration-500 ${
            searchOpen ? "max-h-24 border-b" : "max-h-0"
          }`}
        >
          <form onSubmit={submitSearch} className="container-page flex items-center gap-4 py-4">
            <Search className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.2} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search kits, art forms, occasions…"
              aria-label="Search RangSa"
              className="w-full bg-transparent py-1 text-sm font-light text-foreground outline-none placeholder:text-muted-foreground/70"
            />
            <button
              type="submit"
              className="shrink-0 border-b border-gold/50 pb-1 text-[0.65rem] uppercase tracking-[0.2em] text-maroon"
            >
              Search
            </button>
          </form>
        </div>
      </header>
      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[60] bg-background haveli-wall transition-all duration-500 lg:hidden ${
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
        <ul className="container-page mt-4 max-h-[calc(100svh-9rem)] overflow-y-auto">
          <li className="border-b border-border/70">
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className="block py-4 font-display text-3xl text-maroon"
            >
              Home
            </Link>
          </li>
          {links.map((l) => (
            <li key={l.to} className="border-b border-border/70">
              <Link
                to={l.to}
                onClick={() => setOpen(false)}
                className="block py-4 font-display text-3xl text-maroon"
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li className="border-b border-border/70">
            <a
              href={site.instagram}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 py-4 font-display text-3xl text-maroon"
            >
              Instagram
              <Instagram className="h-5 w-5 text-gold" strokeWidth={1.2} />
            </a>
          </li>
          <li>
            <Link
              to={user ? "/account" : "/auth"}
              onClick={() => setOpen(false)}
              className="block py-4 font-display text-2xl text-maroon"
            >
              {user ? "My Account" : "Sign In"}
            </Link>
          </li>
        </ul>
        <p className="container-page mt-4 text-[0.6rem] uppercase tracking-[0.26em] text-muted-foreground">
          Bringing Colours of Heritage
        </p>
      </div>
    </>
  );
}
