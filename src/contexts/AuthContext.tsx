import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { normalizeUserRole } from '../lib/accessControl';
import type { PersonRecord, Tenant, UserProfile, UserRole } from '../types';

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
  signInWithGoogle: () => Promise<void>;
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
  signInWithGoogle: async () => {},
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
    return 'URI de redirecionamento OAuth divergente. Verifique as Redirect URLs no Supabase e no Google Cloud Console.';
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

  const loadIdentityChain = useCallback(async (authUser: User) => {
    if (!supabase) return;

    const fallback = buildFallbackProfile(authUser);

    try {
      const { data, error } = await supabase.rpc('ensure_user_identity');
      if (!error && data && typeof data === 'object') {
        const result = data as EnsureIdentityResult;
        if (result.profile) {
          setProfile({
            ...fallback,
            ...result.profile,
            id: result.profile.id ?? authUser.id,
            role: normalizeUserRole(result.profile.role),
          });
          setPerson(result.person ?? null);
          setTenant(result.tenant ?? null);
          return;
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

        if (normalizedProfile.tenant_id) {
          const { data: tenantRow } = await supabase
            .from('tenants')
            .select('*')
            .eq('id', normalizedProfile.tenant_id)
            .maybeSingle();
          setTenant((tenantRow as Tenant) ?? null);
        } else {
          setTenant(null);
        }
        return;
      }

      setProfile(fallback);
      setPerson(null);
      setTenant(null);
    } catch (err) {
      console.warn('Erro ao carregar cadeia person -> user -> tenant:', err);
      setProfile(fallback);
      setPerson(null);
      setTenant(null);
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
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // 2. Carrega cadeia person -> user_profiles -> tenant fora do lock de onAuthStateChange
  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);

    loadIdentityChain(user).finally(() => {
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

    setAuthError(null);
    const redirectTo = window.location.origin;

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

  const signOut = useCallback(async () => {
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
        signInWithGoogle,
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

