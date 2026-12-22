import { FormEvent, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { isOwnerEmail, signInOwner, signOutOwner } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const TABLES = ["jobs","applications","agent_logs","interviews","candidate_profiles","ai_conversations","ai_messages"] as const;

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const [counts, setCounts] = useState<Record<string,string>>({});

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({data}) => { setSession(data.session); setLoading(false); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const owner = session && isOwnerEmail(session.user.email);
  useEffect(() => {
    if (!owner || !supabase) return;
    TABLES.forEach(async (t) => {
      const { count, error } = await supabase.from(t).select("*", { count: "exact", head: true });
      setCounts(c => ({...c, [t]: error ? "not available" : String(count ?? 0)}));
    });
  }, [owner]);

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try { await signInOwner(email.trim(), password); setPassword(""); }
    catch (err) { setError(err instanceof Error ? err.message : "Sign-in failed."); }
    finally { setBusy(false); }
  }

  if (loading) return <main className="min-h-screen grid place-items-center">Checking session…</main>;
  if (!isSupabaseConfigured) return <main className="min-h-screen grid place-items-center p-6">Supabase is not configured.</main>;

  if (!owner) return (
    <main className="min-h-screen grid place-items-center p-6">
      <Card className="w-full max-w-sm"><CardHeader><CardTitle>Owner sign in</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <Input type="email" required autoComplete="username" placeholder="Owner email" value={email} onChange={e=>setEmail(e.target.value)} />
          <Input type="password" required autoComplete="current-password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
          <p className="text-xs text-muted-foreground">Owner only. Public sign-up is disabled.</p>
        </form>
      </CardContent></Card>
    </main>);

  return (
    <main className="min-h-screen p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold">Admin dashboard</h1><p className="text-sm text-muted-foreground">{session.user.email}</p></div>
        <Button variant="outline" onClick={signOutOwner}>Sign out</Button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TABLES.map(t => <Card key={t}><CardHeader><CardTitle className="text-base">{t}</CardTitle></CardHeader>
          <CardContent className="text-2xl">{counts[t] ?? "…"}</CardContent></Card>)}
      </div>
      <p className="text-sm text-muted-foreground">Counts load with your authenticated session. Tables appear after the RLS policies are applied.</p>
    </main>);
}
