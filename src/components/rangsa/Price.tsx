import { inr } from "@/lib/rangsa-data";

type Props = {
  price: number;
  mrp?: number;
  /** Tailwind size classes for the selling price. */
  size?: string;
  className?: string;
  showBadge?: boolean;
};

export function Price({
  price,
  mrp,
  size = "text-xl",
  className = "",
  showBadge = false,
}: Props) {
  const hasOffer = typeof mrp === "number" && mrp > price;
  const off = hasOffer ? Math.round(((mrp - price) / mrp) * 100) : 0;

  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 ${className}`}>
      {hasOffer && (
        <span className="font-display text-base text-muted-foreground line-through">
          {inr(mrp)}
        </span>
      )}
      <span className={`font-display text-maroon ${size}`}>{inr(price)}</span>
      {hasOffer && showBadge && (
        <span className="border border-gold/60 px-2 py-[0.15rem] text-[0.55rem] uppercase tracking-[0.2em] text-gold">
          {off}% off
        </span>
      )}
    </span>
  );
}
