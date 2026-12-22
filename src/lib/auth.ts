import { supabase } from "./supabase";
const ownerEmail = (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim().toLowerCase();
export const isOwnerEmail = (email?: string | null) => !ownerEmail || email?.toLowerCase() === ownerEmail;
export async function signInOwner(email: string, password: string) {
  if (!supabase) throw new Error("Supabase is not configured.");
  if (!isOwnerEmail(email)) throw new Error("This email is not the site owner.");
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (!isOwnerEmail(data.user?.email)) { await supabase.auth.signOut(); throw new Error("This account is not the site owner."); }
  return data;
}
export async function signOutOwner() { if (supabase) await supabase.auth.signOut(); }
