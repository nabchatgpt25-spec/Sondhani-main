const AUTH_TOKEN_KEY = 'sondhani_auth_token_v1';
const SAVED_EMAIL_KEY = 'sondhani_saved_email_v1';
const REMEMBER_ME_KEY = 'sondhani_remember_me_v1';

function safeGet(storage: Storage | undefined, key: string): string | null {
  try {
    return storage ? storage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSet(storage: Storage | undefined, key: string, value: string): void {
  try {
    storage?.setItem(key, value);
  } catch {
    // Ignore storage quota or iframe restrictions
  }
}

function safeRemove(storage: Storage | undefined, key: string): void {
  try {
    storage?.removeItem(key);
  } catch {
    // Ignore storage restrictions
  }
}

export function saveAuthSession(token: string, rememberMe: boolean, email?: string): void {
  if (typeof window === 'undefined') return;
  const trimmedToken = token.trim();
  if (!trimmedToken) return;

  safeSet(window.localStorage, REMEMBER_ME_KEY, rememberMe ? '1' : '0');

  if (rememberMe) {
    safeSet(window.localStorage, AUTH_TOKEN_KEY, trimmedToken);
    safeRemove(window.sessionStorage, AUTH_TOKEN_KEY);
    if (email && email.trim()) {
      safeSet(window.localStorage, SAVED_EMAIL_KEY, email.trim().toLowerCase());
    }
  } else {
    safeSet(window.sessionStorage, AUTH_TOKEN_KEY, trimmedToken);
    safeRemove(window.localStorage, AUTH_TOKEN_KEY);
    safeRemove(window.localStorage, SAVED_EMAIL_KEY);
  }
}

export function loadSavedAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  const persistent = safeGet(window.localStorage, AUTH_TOKEN_KEY);
  if (persistent && persistent.trim()) return persistent.trim();
  const ephemeral = safeGet(window.sessionStorage, AUTH_TOKEN_KEY);
  if (ephemeral && ephemeral.trim()) return ephemeral.trim();
  return null;
}

export function loadSavedEmail(): string {
  if (typeof window === 'undefined') return '';
  return safeGet(window.localStorage, SAVED_EMAIL_KEY) || '';
}

export function loadRememberMePreference(): boolean {
  if (typeof window === 'undefined') return true;
  const raw = safeGet(window.localStorage, REMEMBER_ME_KEY);
  if (raw === '0') return false;
  return true;
}

export function clearSavedAuthSession(): void {
  if (typeof window === 'undefined') return;
  safeRemove(window.localStorage, AUTH_TOKEN_KEY);
  safeRemove(window.sessionStorage, AUTH_TOKEN_KEY);
}
