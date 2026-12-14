import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAuthCallbackFromUrl, stripAuthCallbackParams } from './authUrl.ts';

test('parseAuthCallbackFromUrl parses Supabase hash recovery tokens', () => {
  const res = parseAuthCallbackFromUrl(
    '?auth=recovery',
    '#access_token=jwt.abc.123&refresh_token=ref99&type=recovery'
  );
  assert.deepEqual(res, {
    kind: 'recovery',
    accessToken: 'jwt.abc.123',
    tokenHash: undefined,
  });
});

test('parseAuthCallbackFromUrl parses query token_hash recovery links', () => {
  const res = parseAuthCallbackFromUrl('?type=recovery&token_hash=pkce_hash_987', '');
  assert.deepEqual(res, {
    kind: 'recovery',
    accessToken: undefined,
    tokenHash: 'pkce_hash_987',
  });
});

test('parseAuthCallbackFromUrl detects signup email confirmations', () => {
  const res = parseAuthCallbackFromUrl('', '#access_token=abc&type=signup');
  assert.equal(res.kind, 'signup_confirmed');
  assert.equal(res.accessToken, 'abc');
});

test('parseAuthCallbackFromUrl extracts expired link errors', () => {
  const res = parseAuthCallbackFromUrl('', '#error=access_denied&error_description=Email+link+is+invalid');
  assert.deepEqual(res, {
    kind: 'error',
    errorMessage: 'Email link is invalid',
  });
});

test('parseAuthCallbackFromUrl returns none for standard deep links', () => {
  const res = parseAuthCallbackFromUrl('?tab=find_blood&donor=dnr-1', '');
  assert.deepEqual(res, { kind: 'none' });
});

test('stripAuthCallbackParams removes sensitive tokens while keeping safe app query params', () => {
  const cleaned = stripAuthCallbackParams(
    'https://sondhani.example.org/?tab=home&auth=recovery&token_hash=secret&type=recovery#access_token=topsecret'
  );
  assert.equal(cleaned, '/?tab=home');
});
