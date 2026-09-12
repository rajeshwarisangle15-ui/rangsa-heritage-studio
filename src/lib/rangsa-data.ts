import aipanArt from "@/assets/art-aipan.jpg";
import mandalaArt from "@/assets/art-mandala.jpg";
import gondArt from "@/assets/art-gond.jpg";
import aipanKit from "@/assets/kit-aipan.jpg.asset.json";
import mandalaKit from "@/assets/kit-mandala.jpg.asset.json";
import gondKit from "@/assets/kit-gond.jpg.asset.json";

export type ArtFormSlug = "aipan" | "mandala" | "gond";

export type ArtForm = {
  slug: ArtFormSlug;
  name: string;
  origin: string;
  short: string;
  story: string;
  art: string;
  accent: "maroon" | "royal" | "forest";
};

export const artForms: ArtForm[] = [
  {
    slug: "aipan",
    name: "Aipan",
    origin: "Uttarakhand",
    short: "Geometric stories drawn from the traditional art of Uttarakhand.",
    story:
      "Aipan is drawn on doorsteps and walls in the Kumaon hills — white rice paste on red earth, made to welcome, to bless, to mark a day as special. Every grid, dot and lotus carries a meaning passed down by the women who painted them.",
    art: aipanArt,
    accent: "maroon",
  },
  {
    slug: "mandala",
    name: "Mandala",
    origin: "Pan-Indian",
    short: "Ancient patterns transformed into a mindful creative experience.",
    story:
      "A mandala begins at the centre and grows outward, one steady ring at a time. Painting one is less about the finished circle and more about the slow, quiet hour it takes you to get there.",
    art: mandalaArt,
    accent: "royal",
  },
  {
    slug: "gond",
    name: "Gond",
    origin: "Madhya Pradesh",
    short: "Bring the rhythm of Gond storytelling into your own hands.",
    story:
      "Gond artists of central India fill animals, trees and rivers with dots and dashes — each pattern a kind of heartbeat. The paintings are folk tales told without words, in colours borrowed from the forest.",
    art: gondArt,
    accent: "forest",
  },
];

export type Product = {
  slug: string;
  name: string;
  form: ArtFormSlug;
  /** Current selling price — used for cart, checkout and payment. */
  price: number;
  /** Original / MRP price, shown struck through. */
  mrp: number;
  short: string;
  image: string;
  difficulty: string;
  time: string;
  inside: string[];
  gifting: string;
};

export const products: Product[] = [
  {
    slug: "aipan-coaster-set",
    name: "Aipan Art Kit",
    form: "aipan",
    price: 799,
    mrp: 999,
    short: "Create your own Aipan artwork with a 6×6 inch canvas, vibrant colours, brushes, tracing essentials, a reference design, and round coasters.",
    image: aipanKit.url,
    difficulty: "Beginner",
    time: "2–3 hours",
    inside: [
      "4 mango-wood coasters with faint guide lines",
      "3 pots of pigment — chalk white, deep maroon, antique gold",
      "2 fine liner brushes + 1 dotting tool",
      "Aipan pattern booklet with 12 motifs",
      "Sealant sachet and lint cloth",
    ],
    gifting: "Arrives in a maroon rigid box with gold-foiled lotus — ready to gift as is.",
  },
  {
    slug: "mandala-wall-panel",
    name: "Mandala Art Kit",
    form: "mandala",
    price: 799,
    mrp: 999,
    short: "Design your own mandala with a 6×6 inch canvas, colours, brushes, a compass, tracing essentials, a reference design, and round coasters.",
    image: mandalaKit.url,
    difficulty: "Gentle",
    time: "3–4 hours",
    inside: [
      "10-inch birch panel, mandala outline pre-printed",
      "Royal blue, terracotta and cream pigments",
      "Gold ink with dropper",
      "3 detail brushes (00, 000, liner)",
      "Guide card on layering and breathing pace",
      "Brass hanging hook",
    ],
    gifting: "Deep green box, gold thread tie, blank note card included.",
  },
  {
    slug: "gond-canvas-kit",
    name: "Gond Art Kit",
    form: "gond",
    price: 799,
    mrp: 999,
    short: "Explore Gond-inspired patterns with a mount board, vibrant colours, brushes, tracing essentials, a reference design, and round coasters.",
    image: gondKit.url,
    difficulty: "Beginner",
    time: "3 hours",
    inside: [
      "A4 handmade paper canvas with Gond outline",
      "Forest green, indigo, terracotta and mustard paints",
      "4 brushes + 3 wooden dotting tools",
      "Palette dish",
      "Story card on Gond art and its makers",
    ],
    gifting: "Royal blue box with gold lotus emblem and story card.",
  },
];

export const giftCategories = [
  {
    title: "For Teams",
    copy: "An afternoon your team spends creating together, not another mug.",
    accent: "terracotta",
  },
  {
    title: "For Clients",
    copy: "A considered Indian art experience that stays on their desk.",
    accent: "maroon",
  },
  {
    title: "For Partners",
    copy: "Heritage craft, gift-boxed and ready to send in bulk.",
    accent: "royal",
  },
  {
    title: "For Events",
    copy: "Onboarding, offsites and festive hampers, personalised at volume.",
    accent: "forest",
  },
];

export const pillars = [
  { title: "Learn", copy: "Discover the story behind the art." },
  { title: "Create", copy: "Make it yourself instead of simply buying it." },
  { title: "Connect", copy: "Experience Indian heritage in a personal way." },
  { title: "Keep", copy: "Turn the finished artwork into something meaningful." },
];

export const discountPercent = (p: Product) =>
  p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const getForm = (slug: string) => artForms.find((f) => f.slug === slug);
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const productsByForm = (slug: string) => products.filter((p) => p.form === slug);

/** Case-insensitive search across product names, art forms, descriptions and keywords. */
export const searchProducts = (query: string): Product[] => {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/);
  return products.filter((p) => {
    const form = artForms.find((f) => f.slug === p.form);
    const haystack = [
      p.name,
      p.slug.replace(/-/g, " "),
      p.short,
      p.difficulty,
      p.gifting,
      ...p.inside,
      form?.name ?? "",
      form?.origin ?? "",
      form?.short ?? "",
      form?.story ?? "",
      "art kit diy kit indian art painting",
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
};

export const searchArtForms = (query: string): ArtForm[] => {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return artForms.filter((f) =>
    [f.name, f.origin, f.short, f.story].join(" ").toLowerCase().includes(q),
  );
};
