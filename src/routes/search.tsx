import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { searchArtForms, searchProducts } from "@/lib/rangsa-data";
import { ProductCard } from "@/components/rangsa/Sections";
import { Reveal } from "@/components/rangsa/Reveal";
import { VineRule } from "@/components/rangsa/Motifs";

const title = "Search RangSa — Find Your Art Kit";
const description =
  "Search RangSa's DIY Indian art kits by art form, name or occasion — Aipan, Mandala and Gond.";

export const Route = createFileRoute("/search")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q = "" } = Route.useSearch();
  const query = q.trim();
  const results = searchProducts(query);
  const forms = searchArtForms(query);

  return (
    <div className="page-top pb-8">
      <div className="container-page">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">Search</p>
          <h1 className="display-lg mt-4">
            {query ? `Results for “${query}”` : "What would you like to create?"}
          </h1>
          <VineRule className="mt-7 h-4 w-36 text-gold" />
          <p className="body-lede mt-6">
            {!query
              ? "Search by art form, kit name or occasion."
              : results.length > 0
                ? `${results.length} ${results.length === 1 ? "kit" : "kits"} match your search.`
                : "No kits match that search — try “Aipan”, “Mandala” or “Gond”."}
          </p>
        </Reveal>

        {results.length > 0 && (
          <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((p, i) => (
              <ProductCard key={p.slug} product={p} index={i} />
            ))}
          </div>
        )}

        {query && forms.length > 0 && (
          <Reveal className="mt-16 border-t border-border pt-6">
            <p className="eyebrow">Art forms</p>
            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
              {forms.map((f) => (
                <li key={f.slug}>
                  <Link
                    to="/collections/$slug"
                    params={{ slug: f.slug }}
                    className="border-b border-gold/50 pb-1 font-display text-2xl text-maroon"
                  >
                    {f.name}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        {query && results.length === 0 && (
          <Reveal className="mt-12">
            <Link to="/shop" className="btn-royal">
              Browse all kits
            </Link>
          </Reveal>
        )}
      </div>
    </div>
  );
}
