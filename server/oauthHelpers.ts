import crypto from 'node:crypto';
import type { Request } from 'express';

export type OAuthProvider = 'google' | 'facebook';

const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PENDING_STATES = 1000;

export interface PendingOAuthState {
  provider: OAuthProvider;
  nonceHash: string;
  codeVerifier: string;
  mode: 'login' | 'signup';
  expiresAt: number;
}

const globalStore = globalThis as typeof globalThis & {
  __oauthPendingStates?: Map<string, PendingOAuthState>;
};

const pendingStates = (globalStore.__oauthPendingStates ??= new Map());

export const OAUTH_STATE_COOKIE_NAME = 'oauth_state_nonce';

export function getAppUrl(req?: Request): string {
  const envRaw = process.env['APP_URL']?.trim();
  if (envRaw) {
    return envRaw.replace(/\/+$/, '');
  }
  if (req) {
    const rawHost = String(req.headers['x-forwarded-host'] || req.headers['host'] || '')
      .split(',')[0]
      .trim();
    if (rawHost && /^[a-z0-9.-]+(?::\d+)?$/i.test(rawHost)) {
      const protoHeader = String(req.headers['x-forwarded-proto'] || '')
        .split(',')[0]
        .trim()
        .toLowerCase();
      const proto = protoHeader === 'https' || req.secure ? 'https' : 'http';
      return `${proto}://${rawHost}`;
    }
  }
  return 'http://localhost:3000';
}

export function getRedirectUri(callbackPath = '/auth/callback', req?: Request): string {
  return `${getAppUrl(req)}${callbackPath}`;
}

export function getExpectedOrigin(req?: Request): string {
  return new URL(getAppUrl(req)).origin;
}

export function isAllowedOAuthOrigin(originHeader: string | undefined, req?: Request): boolean {
  if (!originHeader) return false;
  try {
    return new URL(originHeader).origin === getExpectedOrigin(req);
  } catch {
    return false;
  }
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function sha256Base64Url(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('base64url');
}

export function createOAuthState(
  provider: OAuthProvider,
  mode: 'login' | 'signup' = 'login'
): { state: string; nonce: string; codeChallenge: string } {
  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (entry.expiresAt <= now) pendingStates.delete(key);
  }
  while (pendingStates.size >= MAX_PENDING_STATES) {
    const oldestKey = pendingStates.keys().next().value;
    if (!oldestKey) break;
    pendingStates.delete(oldestKey);
  }

  const state = crypto.randomBytes(32).toString('hex');
  const nonce = crypto.randomBytes(32).toString('hex');
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = sha256Base64Url(codeVerifier);

  pendingStates.set(state, {
    provider,
    nonceHash: sha256Hex(nonce),
    codeVerifier,
    mode,
    expiresAt: now + STATE_TTL_MS,
  });

  return { state, nonce, codeChallenge };
}

export function consumeOAuthState(
  incomingState: string | undefined,
  cookieNonce: string | undefined
): PendingOAuthState | null {
  if (!incomingState || !cookieNonce) return null;
  const entry = pendingStates.get(incomingState);
  if (!entry) return null;
  pendingStates.delete(incomingState); // Single-use
  if (entry.expiresAt <= Date.now()) return null;

  const expectedBuf = Buffer.from(entry.nonceHash, 'utf8');
  const actualBuf = Buffer.from(sha256Hex(cookieNonce), 'utf8');
  if (
    expectedBuf.length !== actualBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, actualBuf)
  ) {
    return null;
  }
  return entry;
}

export function renderOAuthCallbackHtml(success: boolean, errorMessage?: string): string {
  const payload = success
    ? { type: 'OAUTH_AUTH_SUCCESS' }
    : { type: 'OAUTH_AUTH_ERROR', error: errorMessage || 'Authentication failed' };
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const statusText = success
    ? 'Authentication successful. This window will close automatically.'
    : 'Authentication failed. You can close this window and try again.';

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Sondhani Authentication</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #fdf7f8; color: #1f1720; text-align: center; padding: 24px; }
      .card { max-width: 380px; background: #fff; border: 1px solid #f3d4dc; border-radius: 18px; padding: 24px; box-shadow: 0 12px 32px rgba(136,14,32,0.12); }
      p { margin: 0; font-size: 14px; line-height: 1.5; }
    </style>
  </head>
  <body>
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = '/';
        }
      })();
    </script>
    <div class="card"><p>${statusText}</p></div>
  </body>
</html>`;
}
