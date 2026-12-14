export interface AuthCallbackInfo {
  kind: 'recovery' | 'signup_confirmed' | 'error' | 'none';
  accessToken?: string;
  tokenHash?: string;
  errorMessage?: string;
}

export function parseAuthCallbackFromUrl(search: string, hash: string): AuthCallbackInfo {
  const searchParams = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const hashClean = hash.startsWith('#') ? hash.slice(1) : hash;
  const hashParams = new URLSearchParams(hashClean);

  const errorDesc = hashParams.get('error_description') || searchParams.get('error_description');
  const errorCode = hashParams.get('error') || searchParams.get('error');
  if (errorDesc || errorCode) {
    return {
      kind: 'error',
      errorMessage: (errorDesc || errorCode || 'Authentication link has expired or is invalid.').replace(/\+/g, ' '),
    };
  }

  const type = hashParams.get('type') || searchParams.get('type') || '';
  const accessToken = hashParams.get('access_token') || searchParams.get('access_token') || undefined;
  const tokenHash = hashParams.get('token_hash') || searchParams.get('token_hash') || undefined;

  if (type === 'recovery' && (accessToken || tokenHash)) {
    return {
      kind: 'recovery',
      accessToken,
      tokenHash,
    };
  }

  if (type === 'signup' || type === 'email_change' || type === 'magiclink') {
    return {
      kind: 'signup_confirmed',
      accessToken,
      tokenHash,
    };
  }

  return { kind: 'none' };
}

export function stripAuthCallbackParams(href: string): string {
  try {
    const url = new URL(href);
    const keysToDelete = ['auth', 'type', 'access_token', 'refresh_token', 'token_hash', 'expires_at', 'expires_in', 'token_type', 'error', 'error_code', 'error_description'];
    keysToDelete.forEach((k) => url.searchParams.delete(k));
    return `${url.pathname}${url.search}`;
  } catch {
    return '/';
  }
}
