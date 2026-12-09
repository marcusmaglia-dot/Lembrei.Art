import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getExistingGuestToken, getOrCreateGuestToken } from '../lib/guestSession';

export interface GuestPreferences {
  locale?: string;
  lastStyle?: string;
  bookDraft?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface GuestSessionState {
  session_id?: string;
  guest_token: string;
  person_id?: string | null;
  preferences: GuestPreferences;
  cart_snapshot: unknown[];
}

export interface ResolveCheckoutPersonInput {
  email: string;
  name?: string;
  phone?: string;
}

export interface ResolveCheckoutPersonResult {
  person_id: string;
  email: string;
}

export async function syncGuestPreferences(
  preferences?: GuestPreferences | null,
  cartSnapshot?: unknown[] | null
): Promise<GuestSessionState | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  const guestToken = getOrCreateGuestToken();
  const { data, error } = await supabase.rpc('upsert_guest_session', {
    p_guest_token: guestToken,
    p_preferences: preferences ?? null,
    p_cart_snapshot: cartSnapshot ?? null,
    p_tenant_slug: 'lembrei-art',
  });

  if (error) {
    console.warn('Falha ao sincronizar sessão do visitante:', error.message);
    return null;
  }

  return (data as GuestSessionState) ?? null;
}

export async function loadGuestSession(): Promise<GuestSessionState | null> {
  return syncGuestPreferences(null, null);
}

export async function resolveCheckoutPerson(
  input: ResolveCheckoutPersonInput
): Promise<ResolveCheckoutPersonResult | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const cleanEmail = input.email.trim().toLowerCase();
  if (!cleanEmail) return null;

  const guestToken = getOrCreateGuestToken();
  const { data, error } = await supabase.rpc('resolve_guest_checkout_person', {
    p_guest_token: guestToken,
    p_email: cleanEmail,
    p_name: input.name?.trim() || null,
    p_phone: input.phone?.trim() || null,
    p_tenant_slug: 'lembrei-art',
  });

  if (error) {
    console.warn('Falha ao resolver cliente no checkout:', error.message);
    return null;
  }

  return (data as ResolveCheckoutPersonResult) ?? null;
}

export async function mergeGuestSessionOnLogin(): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  const guestToken = getExistingGuestToken();
  if (!guestToken) return false;

  const { error } = await supabase.rpc('merge_guest_session_to_auth', {
    p_guest_token: guestToken,
  });

  if (error) {
    console.warn('Falha ao mesclar sessão de visitante no login:', error.message);
    return false;
  }

  return true;
}
