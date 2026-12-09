const GUEST_TOKEN_KEY = 'lembrei_guest_token';
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 dias

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string | null | undefined): value is string {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

export function generateGuestToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null;
  const pairs = document.cookie.split(';');
  for (const pair of pairs) {
    const [rawKey, ...rawValue] = pair.trim().split('=');
    if (rawKey === name) {
      return decodeURIComponent(rawValue.join('='));
    }
  }
  return null;
}

function writeCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (typeof document === 'undefined') return;
  const isSecure = typeof window !== 'undefined' && window.location?.protocol === 'https:';
  const secureFlag = isSecure ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;
}

export function getOrCreateGuestToken(): string {
  const fromCookie = readCookie(GUEST_TOKEN_KEY);
  if (isValidUuid(fromCookie)) {
    return fromCookie;
  }

  let fromStorage: string | null = null;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      fromStorage = window.localStorage.getItem(GUEST_TOKEN_KEY);
    }
  } catch {
    fromStorage = null;
  }

  const token = isValidUuid(fromStorage) ? fromStorage : generateGuestToken();

  writeCookie(GUEST_TOKEN_KEY, token, COOKIE_MAX_AGE_SECONDS);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(GUEST_TOKEN_KEY, token);
    }
  } catch {
    // Ignora erro em ambientes com storage bloqueado (ex.: janela anônima restrita)
  }

  return token;
}

export function getExistingGuestToken(): string | null {
  const fromCookie = readCookie(GUEST_TOKEN_KEY);
  if (isValidUuid(fromCookie)) return fromCookie;

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const fromStorage = window.localStorage.getItem(GUEST_TOKEN_KEY);
      if (isValidUuid(fromStorage)) return fromStorage;
    }
  } catch {
    // noop
  }
  return null;
}
