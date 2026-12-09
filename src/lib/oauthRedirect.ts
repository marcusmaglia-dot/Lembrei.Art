const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '[::1]']);

export const DEFAULT_PRODUCTION_APP_URL = 'https://app.lembrei.art';

export interface ResolveOAuthRedirectOptions {
  currentOrigin?: string | null;
  configuredAppUrl?: string | null;
}

/**
 * Indica se o hostname pertence ao ambiente de desenvolvimento local.
 */
export function isLocalHostname(hostname: string): boolean {
  return LOCAL_HOSTNAMES.has(hostname.trim().toLowerCase());
}

function parseHttpOrigin(candidate?: string | null): string | null {
  if (!candidate) return null;
  const trimmed = candidate.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Resolve a origem de retorno do fluxo OAuth (PKCE) garantindo que:
 * - Em produção (Vercel: app.lembrei.art, www.lembrei.art, *.vercel.app), preserve a origem exata
 *   para manter o code_verifier PKCE válido no mesmo origin;
 * - Rejeite protocolos inválidos ou inseguros (ex.: javascript:, file:);
 * - Nunca retorne localhost como fallback quando currentOrigin estiver ausente/inválido.
 */
export function resolveOAuthRedirectUrl(options: ResolveOAuthRedirectOptions = {}): string {
  const currentOrigin = parseHttpOrigin(options.currentOrigin);
  if (currentOrigin) {
    return currentOrigin;
  }

  const configuredOrigin = parseHttpOrigin(options.configuredAppUrl);
  if (configuredOrigin) {
    return configuredOrigin;
  }

  return DEFAULT_PRODUCTION_APP_URL;
}

/**
 * Mensagem orientativa sobre o local gratuito de configuração de Redirect URLs no Supabase Auth.
 */
export function formatOAuthConfigHint(): string {
  return 'Verifique no Supabase Dashboard > Authentication > URL Configuration (gratuito no plano Free) se Site URL e Redirect URLs incluem o domínio da Vercel (ex.: https://app.lembrei.art/** e https://www.lembrei.art/**).';
}

