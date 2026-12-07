import { supabase, isSupabaseConfigured } from '../lib/supabase';

export const GOOGLE_CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar';
const PROVIDER_KEY = 'google_calendar';

export interface GoogleCalendarIntegrationStatus {
  connected: boolean;
  connectedEmail: string | null;
  scopes: string[];
  updatedAt: string | null;
}

const DISCONNECTED_STATUS: GoogleCalendarIntegrationStatus = {
  connected: false,
  connectedEmail: null,
  scopes: [],
  updatedAt: null,
};

export async function getGoogleCalendarStatus(
  userId: string
): Promise<{ status: GoogleCalendarIntegrationStatus; error: string | null }> {
  if (!supabase || !isSupabaseConfigured) {
    return { status: DISCONNECTED_STATUS, error: null };
  }

  const { data, error } = await supabase
    .from('user_integrations')
    .select('is_active, connected_email, scopes, updated_at')
    .eq('user_id', userId)
    .eq('provider', PROVIDER_KEY)
    .maybeSingle();

  if (error) {
    return { status: DISCONNECTED_STATUS, error: error.message };
  }

  if (!data || !data.is_active) {
    return { status: DISCONNECTED_STATUS, error: null };
  }

  return {
    status: {
      connected: true,
      connectedEmail: data.connected_email ?? null,
      scopes: Array.isArray(data.scopes) ? data.scopes : [],
      updatedAt: data.updated_at ?? null,
    },
    error: null,
  };
}

export async function saveGoogleCalendarTokens(params: {
  userId: string;
  tenantId: string | null;
  email: string | null;
  providerToken: string;
  providerRefreshToken?: string | null;
  scopes: string[];
}): Promise<{ error: string | null }> {
  if (!supabase || !isSupabaseConfigured) {
    return { error: 'Supabase não configurado.' };
  }

  const payload = {
    tenant_id: params.tenantId,
    user_id: params.userId,
    provider: PROVIDER_KEY,
    connected_email: params.email,
    scopes: params.scopes,
    is_active: true,
    credentials: {
      access_token: params.providerToken,
      refresh_token: params.providerRefreshToken ?? null,
      updated_at: new Date().toISOString(),
    },
  };

  const { error } = await supabase
    .from('user_integrations')
    .upsert(payload, { onConflict: 'tenant_id,user_id,provider' });

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

export async function disconnectGoogleCalendar(userId: string): Promise<{ error: string | null }> {
  if (!supabase || !isSupabaseConfigured) {
    return { error: 'Supabase não configurado.' };
  }

  const { error } = await supabase
    .from('user_integrations')
    .update({
      is_active: false,
      credentials: {},
    })
    .eq('user_id', userId)
    .eq('provider', PROVIDER_KEY);

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

