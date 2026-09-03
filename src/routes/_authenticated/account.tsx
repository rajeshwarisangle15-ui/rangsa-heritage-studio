import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Reveal } from "@/components/rangsa/Reveal";
import { VineRule } from "@/components/rangsa/Motifs";
import { inr } from "@/lib/rangsa-data";

const title = "My RangSa Account — Orders & Details";
const description =
  "View your RangSa account details and the history of the DIY Indian art kits you've ordered.";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const { user, displayName } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const profile = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, email")
        .eq("id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const orders = useQuery({
    queryKey: ["orders", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("id, status, total_inr, created_at, order_items(quantity, unit_price_inr)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  }

  const name = profile.data?.full_name || displayName;

  return (
    <div className="page-top pb-8">
      <div className="container-page">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">Your Account</p>
          <h1 className="display-lg mt-4">{name ? `Namaste, ${name}` : "Your account"}</h1>
          <VineRule className="mt-6 h-4 w-32 text-gold" />
        </Reveal>

        <div className="mt-12 grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <div className="border-t border-border pt-6">
              <p className="eyebrow">Details</p>
              <dl className="mt-5 space-y-5">
                <div>
                  <dt className="text-[0.6rem] uppercase tracking-[0.24em] text-muted-foreground">
                    Name
                  </dt>
                  <dd className="mt-1 font-display text-xl text-maroon">{name || "—"}</dd>
                </div>
                <div>
                  <dt className="text-[0.6rem] uppercase tracking-[0.24em] text-muted-foreground">
                    Email
                  </dt>
                  <dd className="mt-1 text-sm font-light text-foreground/85">
                    {profile.data?.email || user?.email}
                  </dd>
                </div>
              </dl>
              <button type="button" onClick={signOut} className="btn-outline-gold mt-9">
                Log out
              </button>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="border-t border-border pt-6">
              <p className="eyebrow">Order History</p>

              {orders.isLoading && <p className="body-note mt-5">Fetching your orders…</p>}

              {orders.isError && (
                <p className="body-note mt-5">
                  We couldn't load your orders just now. Please try again in a moment.
                </p>
              )}

              {orders.data && orders.data.length === 0 && (
                <div className="mt-5">
                  <p className="body-note">You haven't ordered a kit yet.</p>
                  <Link to="/shop" className="btn-royal mt-6">
                    Explore Art Kits
                  </Link>
                </div>
              )}

              {orders.data && orders.data.length > 0 && (
                <ul className="mt-5 divide-y divide-border border-y border-border">
                  {orders.data.map((o) => (
                    <li key={o.id} className="flex items-baseline justify-between gap-6 py-5">
                      <div>
                        <p className="font-display text-lg text-maroon">
                          {new Date(o.created_at).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                        <p className="mt-1 text-[0.6rem] uppercase tracking-[0.22em] text-muted-foreground">
                          {o.status} ·{" "}
                          {o.order_items.reduce((n, i) => n + i.quantity, 0)} items
                        </p>
                      </div>
                      <span className="font-display text-lg text-maroon">{inr(o.total_inr)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
