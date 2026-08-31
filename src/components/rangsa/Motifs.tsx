import type { SVGProps } from "react";

/**
 * Fine-line Indian motifs, drawn as strokes so they inherit currentColor.
 * Used sparingly — never more than one motif family per section.
 */

const base = (p: SVGProps<SVGSVGElement>) => ({
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 1,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  vectorEffect: "non-scaling-stroke" as const,
  ...p,
});

export function Lotus(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 40" aria-hidden="true" {...base(props)}>
      <path d="M32 36c0-8 0-14-5-22 6 3 9 9 10 15" />
      <path d="M32 36c0-8 0-14 5-22-6 3-9 9-10 15" />
      <path d="M32 36c-4-6-9-11-17-13 3 7 9 12 15 13" />
      <path d="M32 36c4-6 9-11 17-13-3 7-9 12-15 13" />
      <path d="M32 36c-6-3-13-4-22-1 6 5 15 6 21 3" />
      <path d="M32 36c6-3 13-4 22-1-6 5-15 6-21 3" />
    </svg>
  );
}

export function PeacockFeather(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 96" aria-hidden="true" {...base(props)}>
      <path d="M16 96V34" />
      <ellipse cx="16" cy="22" rx="11" ry="18" />
      <ellipse cx="16" cy="20" rx="6" ry="10" />
      <circle cx="16" cy="19" r="3" />
      <path d="M16 40c-4 6-8 10-13 12M16 40c4 6 8 10 13 12" />
    </svg>
  );
}

export function Paisley(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 40" aria-hidden="true" {...base(props)}>
      <path d="M8 34c-4-12 2-26 16-30 12-3 20 6 18 15-2 8-11 12-17 8-5-3-4-11 2-13" />
      <path d="M14 30c-2-9 3-19 13-22" />
      <circle cx="27" cy="19" r="2.5" />
    </svg>
  );
}

export function Elephant(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 48" aria-hidden="true" {...base(props)}>
      <path d="M12 42V28c0-9 8-16 19-16s19 6 19 15c0 6-3 9-3 15" />
      <path d="M47 42V33" />
      <path d="M22 42v-9M33 42v-8" />
      <path d="M50 22c4-2 8 0 8 4s-4 8-9 7" />
      <path d="M14 20c-4 1-7 6-6 11 1 4 5 6 8 4" />
      <path d="M12 33c-3 4-3 8 1 9 3 1 5-2 5-5" />
      <circle cx="41" cy="20" r="1.2" fill="currentColor" stroke="none" />
      <path d="M24 16c-3-4-2-8 1-9 3-1 6 2 6 5" />
    </svg>
  );
}

export function Peacock(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 56 56" aria-hidden="true" {...base(props)}>
      <path d="M22 52c-2-8 1-14 6-17 6-4 8-10 6-16-2-5-8-7-12-4-3 2-3 6-1 8" />
      <path d="M18 19c-2-2-5-1-5 2M16 15l1-4M20 14l1-4" />
      <path d="M28 21c6 2 12 8 14 16 1 5 0 10-2 15" />
      <path d="M32 26c7 3 12 11 12 20" />
      <circle cx="40" cy="42" r="2.5" />
      <circle cx="34" cy="48" r="2" />
    </svg>
  );
}

export function ArchOutline(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 200 260" preserveAspectRatio="none" aria-hidden="true" {...base(props)}>
      <path d="M4 258V116C4 62 47 18 100 18s96 44 96 98v142" />
      <path d="M14 258V118c0-48 38-88 86-88s86 40 86 88v140" />
    </svg>
  );
}

/** Scalloped Rajasthani cusped arch, used for gate doorways. */
export function CuspedArch(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 200 300" aria-hidden="true" {...base(props)}>
      <path d="M6 298V128c0-14 8-22 18-26-6-14 4-26 18-26 4-12 18-18 30-12 8-10 24-10 32 0 12-6 26 0 30 12 14 0 24 12 18 26 10 4 18 12 18 26v170" />
      <path d="M100 34v-10M100 24l-4-6h8z" />
    </svg>
  );
}

/** Horizontal decorative vine — thin, block-print flavoured. */
export function VineRule({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 16"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.7"
      strokeLinecap="round"
    >
      <path d="M0 8h240" />
      <path d="M40 8c4-6 10-6 14 0-4 6-10 6-14 0zM186 8c4-6 10-6 14 0-4 6-10 6-14 0z" />
      <path d="M120 2c5 3 5 9 0 12-5-3-5-9 0-12z" />
      <path d="M70 8c3-4 7-4 10 0M160 8c3-4 7-4 10 0" />
    </svg>
  );
}

/** Repeating footer border: elephants, lotus, peacocks, paisley, arches, vines. */
export function FooterBorder({ className = "" }: { className?: string }) {
  return (
    <div className={`w-full overflow-hidden ${className}`} aria-hidden="true">
      <div className="flex min-w-full items-end justify-between gap-6 opacity-70">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="flex shrink-0 items-end gap-5">
            <Elephant className="h-8 w-11 text-forest/70" />
            <Lotus className="h-6 w-9 text-maroon/60" />
            <Paisley className="h-7 w-8 text-gold" />
            <Peacock className="h-9 w-9 text-forest/70" />
            <Paisley className="h-7 w-8 -scale-x-100 text-gold" />
            <Lotus className="h-6 w-9 text-maroon/60" />
          </div>
        ))}
      </div>
      <div className="gold-rule mt-3" />
    </div>
  );
}
