import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type AuthContextValue = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  displayName: string;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  loading: true,
  displayName: "",
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setLoading(false);
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const user = session?.user ?? null;
    const meta = (user?.user_metadata ?? {}) as { full_name?: string };
    return {
      user,
      session,
      loading,
      displayName: meta.full_name?.trim() || user?.email?.split("@")[0] || "",
    };
  }, [session, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

/** Turns backend auth errors into calm, brand-appropriate messages. */
export function friendlyAuthError(message?: string): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login credentials")) return "That email and password don't match.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "An account already exists with this email. Please log in instead.";
  if (m.includes("password should be at least") || m.includes("weak"))
    return "Please choose a password of at least 6 characters.";
  if (m.includes("email not confirmed"))
    return "Please confirm your email from the link we sent you.";
  if (m.includes("invalid email") || m.includes("unable to validate email"))
    return "Please enter a valid email address.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Too many attempts just now. Please try again in a moment.";
  if (m.includes("fetch") || m.includes("network"))
    return "We couldn't reach RangSa just now. Please check your connection.";
  return "Something didn't go through. Please try again.";
}
