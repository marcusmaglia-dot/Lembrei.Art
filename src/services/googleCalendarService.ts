import { supabase, isSupabaseConfigured } from '../lib/supabase';

export const GOOGLE_CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar';
export const LEMBREI_CALENDAR_SUMMARY = 'Lembrei.ART';
const GOOGLE_CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';
const PROVIDER_KEY = 'google_calendar';

export interface GoogleCalendarIntegrationStatus {
  connected: boolean;
  connectedEmail: string | null;
  calendarId: string | null;
  calendarSummary: string | null;
  scopes: string[];
  updatedAt: string | null;
}

const DISCONNECTED_STATUS: GoogleCalendarIntegrationStatus = {
  connected: false,
  connectedEmail: null,
  calendarId: null,
  calendarSummary: null,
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
    .select('is_active, connected_email, scopes, updated_at, credentials')
    .eq('user_id', userId)
    .eq('provider', PROVIDER_KEY)
    .maybeSingle();

  if (error) {
    return { status: DISCONNECTED_STATUS, error: error.message };
  }

  if (!data || !data.is_active) {
    return { status: DISCONNECTED_STATUS, error: null };
  }

  const creds = (data.credentials && typeof data.credentials === 'object'
    ? data.credentials
    : {}) as Record<string, unknown>;

  return {
    status: {
      connected: true,
      connectedEmail: data.connected_email ?? null,
      calendarId: typeof creds.calendar_id === 'string' ? creds.calendar_id : null,
      calendarSummary: typeof creds.calendar_summary === 'string' ? creds.calendar_summary : null,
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
  calendarId?: string | null;
  calendarSummary?: string | null;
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
      calendar_id: params.calendarId ?? null,
      calendar_summary: params.calendarSummary ?? null,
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

  const { data: existing } = await supabase
    .from('user_integrations')
    .select('credentials')
    .eq('user_id', userId)
    .eq('provider', PROVIDER_KEY)
    .maybeSingle();

  const creds = (existing?.credentials && typeof existing.credentials === 'object'
    ? existing.credentials
    : {}) as Record<string, unknown>;
  const accessToken = typeof creds.access_token === 'string' ? creds.access_token : null;
  const calendarId = typeof creds.calendar_id === 'string' ? creds.calendar_id : null;

  if (accessToken && calendarId) {
    try {
      await fetch(`${GOOGLE_CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch {
      // Prossegue com a desconexão local mesmo se a chamada ao Google falhar
    }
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

export interface EnsureCalendarResult {
  calendarId: string | null;
  calendarSummary: string | null;
  created: boolean;
  error: string | null;
}

function formatGoogleApiError(status: number, fallback: string): string {
  if (status === 401) {
    return 'Token Google expirado ou inválido (401). Reconecte a Google Agenda.';
  }
  if (status === 403) {
    return 'Permissão insuficiente na Google Agenda (403). Autorize o escopo completo.';
  }
  return fallback;
}

/**
 * Garante de forma idempotente que a agenda secundária `Lembrei.ART` exista
 * na conta Google do usuário, reutilizando-a se já existir ou criando-a caso contrário.
 */
export async function ensureLembreiArtCalendar(
  accessToken: string,
  timeZone = 'America/Sao_Paulo'
): Promise<EnsureCalendarResult> {
  if (!accessToken) {
    return {
      calendarId: null,
      calendarSummary: null,
      created: false,
      error: 'Access token do Google ausente.',
    };
  }

  try {
    const listRes = await fetch(`${GOOGLE_CALENDAR_API_BASE}/users/me/calendarList`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!listRes.ok) {
      return {
        calendarId: null,
        calendarSummary: null,
        created: false,
        error: formatGoogleApiError(
          listRes.status,
          `Falha ao listar agendas no Google (${listRes.status}).`
        ),
      };
    }

    const listData = (await listRes.json()) as {
      items?: Array<{ id?: string; summary?: string }>;
    };
    const existing = listData.items?.find(
      (item) => item.summary === LEMBREI_CALENDAR_SUMMARY && typeof item.id === 'string'
    );

    if (existing?.id) {
      return {
        calendarId: existing.id,
        calendarSummary: existing.summary ?? LEMBREI_CALENDAR_SUMMARY,
        created: false,
        error: null,
      };
    }

    const createRes = await fetch(`${GOOGLE_CALENDAR_API_BASE}/calendars`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        summary: LEMBREI_CALENDAR_SUMMARY,
        description: 'Agenda dedicada gerenciada pelo sistema Lembrei.ART',
        timeZone,
      }),
    });

    if (!createRes.ok) {
      return {
        calendarId: null,
        calendarSummary: null,
        created: false,
        error: formatGoogleApiError(
          createRes.status,
          `Falha ao criar agenda ${LEMBREI_CALENDAR_SUMMARY} (${createRes.status}).`
        ),
      };
    }

    const created = (await createRes.json()) as { id?: string; summary?: string };
    if (!created.id) {
      return {
        calendarId: null,
        calendarSummary: null,
        created: false,
        error: 'Google Calendar API não retornou o ID da agenda criada.',
      };
    }

    return {
      calendarId: created.id,
      calendarSummary: created.summary ?? LEMBREI_CALENDAR_SUMMARY,
      created: true,
      error: null,
    };
  } catch (err) {
    return {
      calendarId: null,
      calendarSummary: null,
      created: false,
      error: err instanceof Error ? err.message : 'Erro de rede ao acessar Google Calendar API.',
    };
  }
}

export interface GoogleCalendarEventPayload {
  summary: string;
  description?: string;
  start: { dateTime: string; timeZone?: string } | { date: string };
  end: { dateTime: string; timeZone?: string } | { date: string };
}

export async function createCalendarEvent(
  accessToken: string,
  calendarId: string,
  event: GoogleCalendarEventPayload
): Promise<{ eventId: string | null; error: string | null }> {
  try {
    const res = await fetch(
      `${GOOGLE_CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      }
    );
    if (!res.ok) {
      return {
        eventId: null,
        error: formatGoogleApiError(res.status, `Falha ao criar evento (${res.status}).`),
      };
    }
    const data = (await res.json()) as { id?: string };
    return { eventId: data.id ?? null, error: null };
  } catch (err) {
    return {
      eventId: null,
      error: err instanceof Error ? err.message : 'Erro de rede ao criar evento.',
    };
  }
}

export async function updateCalendarEvent(
  accessToken: string,
  calendarId: string,
  eventId: string,
  event: Partial<GoogleCalendarEventPayload>
): Promise<{ error: string | null }> {
  try {
    const res = await fetch(
      `${GOOGLE_CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      }
    );
    if (!res.ok) {
      return {
        error: formatGoogleApiError(res.status, `Falha ao atualizar evento (${res.status}).`),
      };
    }
    return { error: null };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Erro de rede ao atualizar evento.' };
  }
}

export async function deleteCalendarEvent(
  accessToken: string,
  calendarId: string,
  eventId: string
): Promise<{ error: string | null }> {
  try {
    const res = await fetch(
      `${GOOGLE_CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    if (!res.ok && res.status !== 404) {
      return {
        error: formatGoogleApiError(res.status, `Falha ao apagar evento (${res.status}).`),
      };
    }
    return { error: null };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Erro de rede ao apagar evento.' };
  }
}

export async function queryCalendarFreeBusy(
  accessToken: string,
  calendarId: string,
  timeMin: string,
  timeMax: string
): Promise<{ busy: Array<{ start: string; end: string }>; error: string | null }> {
  try {
    const res = await fetch(`${GOOGLE_CALENDAR_API_BASE}/freeBusy`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        timeMin,
        timeMax,
        items: [{ id: calendarId }],
      }),
    });
    if (!res.ok) {
      return {
        busy: [],
        error: formatGoogleApiError(res.status, `Falha ao consultar freeBusy (${res.status}).`),
      };
    }
    const data = (await res.json()) as {
      calendars?: Record<string, { busy?: Array<{ start: string; end: string }> }>;
    };
    return { busy: data.calendars?.[calendarId]?.busy ?? [], error: null };
  } catch (err) {
    return {
      busy: [],
      error: err instanceof Error ? err.message : 'Erro de rede ao consultar freeBusy.',
    };
  }
}

