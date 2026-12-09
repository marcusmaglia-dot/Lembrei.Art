import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { isAdminRole, normalizeUserRole } from '../lib/accessControl';
import { formatOAuthConfigHint, resolveOAuthRedirectUrl } from '../lib/oauthRedirect';
import { mergeGuestSessionOnLogin } from '../services/clientSessionService';
import {
  disconnectGoogleCalendar as disconnectGoogleCalendarService,
  ensureLembreiArtCalendar,
  getGoogleCalendarStatus,
  GOOGLE_CALENDAR_SCOPE,
  LEMBREI_CALENDAR_SUMMARY,
  saveGoogleCalendarTokens,
} from '../services/googleCalendarService';
import type { PersonRecord, Tenant, UserProfile, UserRole } from '../types';

const PENDING_CALENDAR_OAUTH_KEY = 'lembrei_pending_calendar_oauth';

interface EnsureIdentityResult {
  profile?: Partial<UserProfile> | null;
  person?: PersonRecord | null;
  tenant?: Tenant | null;
  error?: string;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  person: PersonRecord | null;
  tenant: Tenant | null;
  role: UserRole;
  isAuthenticated: boolean;
  loading: boolean;
  authError: string | null;
  isConfigured: boolean;
  googleCalendarConnected: boolean;
  googleCalendarEmail: string | null;
  googleCalendarId: string | null;
  googleCalendarLoading: boolean;
  googleCalendarError: string | null;
  signInWithGoogle: () => Promise<void>;
  connectGoogleCalendar: () => Promise<void>;
  disconnectGoogleCalendar: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshIdentity: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  person: null,
  tenant: null,
  role: 'CLIENTE',
  isAuthenticated: false,
  loading: false,
  authError: null,
  isConfigured: isSupabaseConfigured,
  googleCalendarConnected: false,
  googleCalendarEmail: null,
  googleCalendarId: null,
  googleCalendarLoading: false,
  googleCalendarError: null,
  signInWithGoogle: async () => {},
  connectGoogleCalendar: async () => {},
  disconnectGoogleCalendar: async () => {},
  signOut: async () => {},
  refreshIdentity: async () => {},
  clearAuthError: () => {},
});

function translateAuthError(rawMessage: string): string {
  const msg = rawMessage.trim();
  const lower = msg.toLowerCase();

  if (lower.includes('provider is not enabled') || lower.includes('unsupported provider')) {
    return 'Google OAuth ainda não está ativado no painel do Supabase (Authentication > Providers > Google).';
  }
  if (lower.includes('access_denied')) {
    return 'Login cancelado ou acesso negado na conta Google.';
  }
  if (lower.includes('redirect_uri_mismatch')) {
    return `URI de redirecionamento OAuth divergente. ${formatOAuthConfigHint()}`;
  }
  if (
    lower.includes('code verifier') ||
    lower.includes('code_verifier') ||
    lower.includes('flow_state') ||
    lower.includes('bad_oauth_state')
  ) {
    return `Sessão PKCE de retorno OAuth inválida ou expirada entre domínios. ${formatOAuthConfigHint()}`;
  }
  if (lower.includes('invalid_client') || lower.includes('unauthorized_client')) {
    return 'Client ID ou Client Secret do Google inválido nas configurações do Supabase.';
  }
  if (lower.includes('rate limit')) {
    return 'Muitas tentativas de login. Aguarde alguns segundos e tente novamente.';
  }
  return msg || 'Não foi possível concluir a autenticação com o Google.';
}

function buildFallbackProfile(authUser: User): UserProfile {
  const metadata = authUser.user_metadata ?? {};
  const email = (authUser.email ?? '').trim().toLowerCase() || null;
  const fullName =
    (typeof metadata.full_name === 'string' && metadata.full_name.trim()) ||
    (typeof metadata.name === 'string' && metadata.name.trim()) ||
    (email ? email.split('@')[0] : 'Usuário Google');
  const avatarUrl =
    (typeof metadata.avatar_url === 'string' && metadata.avatar_url.trim()) ||
    (typeof metadata.picture === 'string' && metadata.picture.trim()) ||
    null;

  return {
    id: authUser.id,
    tenant_id: null,
    person_id: null,
    company_person_id: null,
    email,
    full_name: fullName,
    avatar_url: avatarUrl,
    role: 'CLIENTE',
  };
}

function cleanOAuthParamsFromUrl(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  const keysToClean = ['code', 'state', 'error', 'error_code', 'error_description'];
  let changed = false;

  keysToClean.forEach((key) => {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  });

  if (url.hash && (url.hash.includes('access_token=') || url.hash.includes('error='))) {
    url.hash = '';
    changed = true;
  }

  if (changed) {
    const cleanSearch = url.searchParams.toString();
    const nextUrl = `${url.pathname}${cleanSearch ? `?${cleanSearch}` : ''}${url.hash}`;
    window.history.replaceState({}, document.title, nextUrl);
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [person, setPerson] = useState<PersonRecord | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const [googleCalendarConnected, setGoogleCalendarConnected] = useState<boolean>(false);
  const [googleCalendarEmail, setGoogleCalendarEmail] = useState<string | null>(null);
  const [googleCalendarId, setGoogleCalendarId] = useState<string | null>(null);
  const [googleCalendarLoading, setGoogleCalendarLoading] = useState<boolean>(false);
  const [googleCalendarError, setGoogleCalendarError] = useState<string | null>(null);

  const pendingProviderTokensRef = useRef<{
    providerToken: string | null;
    providerRefreshToken: string | null;
  }>({ providerToken: null, providerRefreshToken: null });

  const captureProviderTokens = (session: Session | null) => {
    if (session?.provider_token) {
      pendingProviderTokensRef.current = {
        providerToken: session.provider_token,
        providerRefreshToken: session.provider_refresh_token ?? null,
      };
    }
  };

  const loadIdentityChain = useCallback(async (authUser: User) => {
    if (!supabase) return;

    const fallback = buildFallbackProfile(authUser);

    try {
      void mergeGuestSessionOnLogin();
      const { data, error } = await supabase.rpc('ensure_user_identity');
      if (!error && data && typeof data === 'object') {
        const result = data as EnsureIdentityResult;
        if (result.profile) {
          const resolvedProfile: UserProfile = {
            ...fallback,
            ...result.profile,
            id: result.profile.id ?? authUser.id,
            role: normalizeUserRole(result.profile.role),
          };
          setProfile(resolvedProfile);
          setPerson(result.person ?? null);
          setTenant(result.tenant ?? null);
          return { resolvedProfile, resolvedTenant: result.tenant ?? null };
        }
      }

      if (error) {
        console.warn('Fallback ao carregar identidade via tabelas (ensure_user_identity indisponível):', error.message);
      }

      // Fallback direto às tabelas caso a RPC ainda não exista ou falhe
      const { data: profileRow, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      if (!profileError && profileRow) {
        const normalizedProfile: UserProfile = {
          ...fallback,
          ...(profileRow as Partial<UserProfile>),
          id: authUser.id,
          role: normalizeUserRole((profileRow as Partial<UserProfile>).role),
        };
        setProfile(normalizedProfile);

        if (normalizedProfile.person_id) {
          const { data: personRow } = await supabase
            .from('person')
            .select('*')
            .eq('id', normalizedProfile.person_id)
            .maybeSingle();
          setPerson((personRow as PersonRecord) ?? null);
        } else {
          setPerson(null);
        }

        let resolvedTenant: Tenant | null = null;
        if (normalizedProfile.tenant_id) {
          const { data: tenantRow } = await supabase
            .from('tenants')
            .select('*')
            .eq('id', normalizedProfile.tenant_id)
            .maybeSingle();
          resolvedTenant = (tenantRow as Tenant) ?? null;
          setTenant(resolvedTenant);
        } else {
          setTenant(null);
        }
        return { resolvedProfile: normalizedProfile, resolvedTenant };
      }

      setProfile(fallback);
      setPerson(null);
      setTenant(null);
      return { resolvedProfile: fallback, resolvedTenant: null };
    } catch (err) {
      console.warn('Erro ao carregar cadeia person -> user -> tenant:', err);
      setProfile(fallback);
      setPerson(null);
      setTenant(null);
      return { resolvedProfile: fallback, resolvedTenant: null };
    }
  }, []);

  // 1. Inicializa sessão e escuta eventos de autenticação (sem queries síncronas no callback)
  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const callbackError =
        searchParams.get('error_description') ||
        searchParams.get('error') ||
        hashParams.get('error_description') ||
        hashParams.get('error');

      if (callbackError) {
        sessionStorage.removeItem(PENDING_CALENDAR_OAUTH_KEY);
        setAuthError(translateAuthError(decodeURIComponent(callbackError.replace(/\+/g, ' '))));
        cleanOAuthParamsFromUrl();
      }
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data: { session }, error }) => {
        if (!isMounted) return;
        if (error) {
          setAuthError(translateAuthError(error.message));
        }
        captureProviderTokens(session);
        setUser(session?.user ?? null);
        if (!session?.user) {
          setLoading(false);
        } else {
          cleanOAuthParamsFromUrl();
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setAuthError(translateAuthError(err instanceof Error ? err.message : String(err)));
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      captureProviderTokens(session);
      const nextUser = session?.user ?? null;
      setUser(nextUser);

      if (event === 'SIGNED_IN') {
        setAuthError(null);
        cleanOAuthParamsFromUrl();
      }

      if (!nextUser) {
        setProfile(null);
        setPerson(null);
        setTenant(null);
        setGoogleCalendarConnected(false);
        setGoogleCalendarEmail(null);
        setGoogleCalendarError(null);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // 2. Carrega cadeia person -> user_profiles -> tenant e sincroniza integração do Google Agenda (apenas ADMIN / SUPER USER)
  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);

    loadIdentityChain(user)
      .then(async (identity) => {
        if (!active) return;

        const resolvedRole = identity?.resolvedProfile?.role ?? 'CLIENTE';
        const resolvedTenantId = identity?.resolvedProfile?.tenant_id ?? identity?.resolvedTenant?.id ?? null;

        if (!isAdminRole(resolvedRole)) {
          sessionStorage.removeItem(PENDING_CALENDAR_OAUTH_KEY);
          setGoogleCalendarConnected(false);
          setGoogleCalendarEmail(null);
          setGoogleCalendarId(null);
          setGoogleCalendarError(null);
          return;
        }

        setGoogleCalendarLoading(true);
        setGoogleCalendarError(null);

        const isPendingCalendar = sessionStorage.getItem(PENDING_CALENDAR_OAUTH_KEY) === '1';
        const { providerToken, providerRefreshToken } = pendingProviderTokensRef.current;

        if (isPendingCalendar) {
          sessionStorage.removeItem(PENDING_CALENDAR_OAUTH_KEY);
          let resolvedProviderToken = providerToken;
          let resolvedRefreshToken = providerRefreshToken;

          if (!resolvedProviderToken && supabase) {
            const { data: sessionData } = await supabase.auth.getSession();
            resolvedProviderToken = sessionData.session?.provider_token ?? null;
            resolvedRefreshToken = sessionData.session?.provider_refresh_token ?? resolvedRefreshToken;
          }

          if (resolvedProviderToken) {
            const ensured = await ensureLembreiArtCalendar(resolvedProviderToken);
            const { error: saveErr } = await saveGoogleCalendarTokens({
              userId: user.id,
              tenantId: resolvedTenantId,
              email: user.email ?? identity?.resolvedProfile?.email ?? null,
              providerToken: resolvedProviderToken,
              providerRefreshToken: resolvedRefreshToken,
              calendarId: ensured.calendarId,
              calendarSummary: ensured.calendarSummary ?? LEMBREI_CALENDAR_SUMMARY,
              scopes: [GOOGLE_CALENDAR_SCOPE],
            });
            pendingProviderTokensRef.current = { providerToken: null, providerRefreshToken: null };

            if (!active) return;
            if (saveErr) {
              setGoogleCalendarError(
                `Permissão concedida, mas não foi possível salvar em user_integrations (${saveErr}). Execute a migration 04_user_integrations_google_calendar.sql.`
              );
            } else {
              setGoogleCalendarConnected(true);
              setGoogleCalendarEmail(user.email ?? identity?.resolvedProfile?.email ?? null);
              setGoogleCalendarId(ensured.calendarId);
              if (ensured.error) {
                setGoogleCalendarError(
                  `Agenda autorizada, mas falhou ao criar ${LEMBREI_CALENDAR_SUMMARY}: ${ensured.error}`
                );
              }
            }
            setGoogleCalendarLoading(false);
            return;
          } else {
            setGoogleCalendarError(
              'O Google não retornou o token de acesso da agenda (provider_token). Clique em "Adicionar Google Agenda" novamente.'
            );
          }
        }

        const { status, error: statusErr } = await getGoogleCalendarStatus(user.id);
        if (!active) return;

        setGoogleCalendarConnected(status.connected);
        setGoogleCalendarEmail(status.connectedEmail);
        setGoogleCalendarId(status.calendarId);
        if (statusErr && !statusErr.includes('does not exist') && !statusErr.includes('schema cache')) {
          setGoogleCalendarError(statusErr);
        }
        setGoogleCalendarLoading(false);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, loadIdentityChain]);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) {
      setAuthError('Supabase não configurado. Preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.');
      return;
    }

    sessionStorage.removeItem(PENDING_CALENDAR_OAUTH_KEY);
    setAuthError(null);
    const redirectTo = resolveOAuthRedirectUrl({
      currentOrigin: typeof window !== 'undefined' ? window.location.origin : undefined,
      configuredAppUrl: import.meta.env.VITE_APP_URL,
    });

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        },
      },
    });

    if (error) {
      const translated = translateAuthError(error.message);
      setAuthError(translated);
      throw new Error(translated);
    }
  }, []);

  const connectGoogleCalendar = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) {
      setGoogleCalendarError('Supabase não configurado.');
      return;
    }

    const currentRole = user ? normalizeUserRole(profile?.role) : 'CLIENTE';
    if (!user || !isAdminRole(currentRole)) {
      setGoogleCalendarError('Apenas administradores do tenant podem autorizar a Google Agenda.');
      return;
    }

    setGoogleCalendarError(null);
    setGoogleCalendarLoading(true);
    sessionStorage.setItem(PENDING_CALENDAR_OAUTH_KEY, '1');

    const redirectTo = resolveOAuthRedirectUrl({
      currentOrigin: typeof window !== 'undefined' ? window.location.origin : undefined,
      configuredAppUrl: import.meta.env.VITE_APP_URL,
    });

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        scopes: GOOGLE_CALENDAR_SCOPE,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
          ...(user.email ? { login_hint: user.email } : {}),
        },
      },
    });

    if (error) {
      sessionStorage.removeItem(PENDING_CALENDAR_OAUTH_KEY);
      setGoogleCalendarLoading(false);
      const translated = translateAuthError(error.message);
      setGoogleCalendarError(translated);
    }
  }, [user, profile?.role]);

  const disconnectGoogleCalendar = useCallback(async () => {
    if (!user) return;
    setGoogleCalendarLoading(true);
    setGoogleCalendarError(null);
    const { error } = await disconnectGoogleCalendarService(user.id);
    setGoogleCalendarLoading(false);
    if (error) {
      setGoogleCalendarError(error);
      return;
    }
    setGoogleCalendarConnected(false);
    setGoogleCalendarEmail(null);
  }, [user]);

  const signOut = useCallback(async () => {
    sessionStorage.removeItem(PENDING_CALENDAR_OAUTH_KEY);
    if (supabase && isSupabaseConfigured) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setAuthError(translateAuthError(error.message));
      }
    }
    setUser(null);
    setProfile(null);
    setPerson(null);
    setTenant(null);
    setGoogleCalendarConnected(false);
    setGoogleCalendarEmail(null);
    setGoogleCalendarError(null);
  }, []);

  const refreshIdentity = useCallback(async () => {
    if (user) {
      await loadIdentityChain(user);
    }
  }, [user, loadIdentityChain]);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const role: UserRole = user ? normalizeUserRole(profile?.role) : 'CLIENTE';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        person,
        tenant,
        role,
        isAuthenticated: Boolean(user),
        loading,
        authError,
        isConfigured: isSupabaseConfigured,
        googleCalendarConnected,
        googleCalendarEmail,
        googleCalendarId,
        googleCalendarLoading,
        googleCalendarError,
        signInWithGoogle,
        connectGoogleCalendar,
        disconnectGoogleCalendar,
        signOut,
        refreshIdentity,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

