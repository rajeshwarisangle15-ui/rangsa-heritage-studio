import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { friendlyAuthError, useAuth } from "@/lib/auth";
import { Reveal } from "@/components/rangsa/Reveal";
import { VineRule } from "@/components/rangsa/Motifs";

const title = "Your RangSa Account — Sign in or Create One";
const description =
  "Log in or create a RangSa account to keep your art kits, orders and creative journey in one place.";

const searchSchema = z.object({
  mode: z.enum(["login", "signup"]).optional(),
});

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: AuthPage,
});

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const field =
  "mt-2 w-full border border-border bg-background px-4 py-3 text-sm font-light text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-gold";
const label = "text-[0.6rem] uppercase tracking-[0.24em] text-muted-foreground";

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">(search.mode ?? "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  if (!loading && user) {
    navigate({ to: "/account", replace: true });
  }

  const switchMode = (next: "login" | "signup") => {
    setMode(next);
    setError("");
    setNotice("");
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!emailRe.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Please choose a password of at least 6 characters.");
      return;
    }
    if (mode === "signup") {
      if (name.trim().length < 2) {
        setError("Please tell us your name.");
        return;
      }
      if (password !== confirm) {
        setError("The two passwords don't match.");
        return;
      }
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/account`,
            data: { full_name: name.trim() },
          },
        });
        if (err) {
          setError(friendlyAuthError(err.message));
        } else if (!data.session) {
          setNotice("Almost there — please confirm your email from the link we just sent you.");
        } else {
          navigate({ to: "/account", replace: true });
        }
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) setError(friendlyAuthError(err.message));
        else navigate({ to: "/account", replace: true });
      }
    } catch {
      setError("We couldn't reach RangSa just now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-top pb-8">
      <div className="container-page">
        <Reveal className="mx-auto max-w-md">
          <p className="eyebrow">{mode === "signup" ? "Join RangSa" : "Welcome back"}</p>
          <h1 className="display-lg mt-4">
            {mode === "signup" ? "Create your account" : "Sign in"}
          </h1>
          <VineRule className="mt-6 h-4 w-32 text-gold" />

          <div className="mt-8 flex gap-8 border-b border-border/70">
            {(["login", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`-mb-px border-b pb-3 text-[0.65rem] uppercase tracking-[0.2em] transition-colors ${
                  mode === m
                    ? "border-gold text-maroon"
                    : "border-transparent text-muted-foreground hover:text-maroon"
                }`}
              >
                {m === "login" ? "Log in" : "Sign up"}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
            {mode === "signup" && (
              <div>
                <label className={label} htmlFor="name">
                  Name
                </label>
                <input
                  id="name"
                  className={field}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  placeholder="Your name"
                />
              </div>
            )}

            <div>
              <label className={label} htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className={field}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className={label} htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className={field}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                placeholder="••••••••"
              />
            </div>

            {mode === "signup" && (
              <div>
                <label className={label} htmlFor="confirm">
                  Confirm password
                </label>
                <input
                  id="confirm"
                  type="password"
                  className={field}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  placeholder="••••••••"
                />
              </div>
            )}

            {error && (
              <p className="border-l-2 border-terracotta pl-4 text-sm font-light text-terracotta">
                {error}
              </p>
            )}
            {notice && (
              <p className="border-l-2 border-gold pl-4 text-sm font-light text-muted-foreground">
                {notice}
              </p>
            )}

            <button type="submit" disabled={busy} className="btn-royal w-full disabled:opacity-60">
              {busy ? "One moment…" : mode === "signup" ? "Create account" : "Log in"}
            </button>
          </form>

          <p className="body-note mt-8">
            {mode === "signup" ? (
              <>
                Already with us?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="border-b border-gold/50 text-maroon"
                >
                  Log in
                </button>
              </>
            ) : (
              <>
                New to RangSa?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="border-b border-gold/50 text-maroon"
                >
                  Create an account
                </button>
              </>
            )}
          </p>
          <p className="mt-4">
            <Link
              to="/shop"
              className="text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-maroon"
            >
              Continue browsing kits
            </Link>
          </p>
        </Reveal>
      </div>
    </div>
  );
}
