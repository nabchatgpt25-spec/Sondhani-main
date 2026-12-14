import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFontFamilyStack,
  getAvailabilityMeta,
  getBloodGroupTone,
  getDonorInitials,
  getRequestStatusMeta,
  getUrgencyMeta,
} from './designSystem';

test('buildFontFamilyStack preserves Bengali fallback and strips unsafe characters', () => {
  const display = buildFontFamilyStack('Manrope', 'display');
  assert.match(display, /^'Manrope', 'Noto Sans Bengali'/);

  const editorial = buildFontFamilyStack('Fraunces', 'display');
  assert.match(editorial, /^'Fraunces', 'Noto Serif Bengali'/);

  const sanitized = buildFontFamilyStack("DM Sans'; DROP TABLE--", 'body');
  assert.equal(sanitized.includes(';'), false);
  assert.match(sanitized, /'Noto Sans Bengali'/);

  const mono = buildFontFamilyStack(undefined, 'mono');
  assert.match(mono, /^'JetBrains Mono'/);
});

test('getDonorInitials strips medical titles and handles edge cases', () => {
  assert.equal(getDonorInitials('Dr. Rafiqul Islam'), 'RI');
  assert.equal(getDonorInitials('Prof. Nusrat Jahan Chowdhury'), 'NC');
  assert.equal(getDonorInitials('Tariq'), 'TA');
  assert.equal(getDonorInitials(''), 'SD');
});

test('status and urgency metadata return explicit text labels and valid semantic tones', () => {
  assert.deepEqual(getAvailabilityMeta('available'), {
    label: 'Available',
    tone: 'success',
    liveDot: true,
  });
  assert.equal(getAvailabilityMeta('ineligible').tone, 'warning');
  assert.equal(getRequestStatusMeta('fulfilled').tone, 'success');
  assert.equal(getRequestStatusMeta('pending').tone, 'warning');
  assert.equal(getUrgencyMeta('critical').tone, 'danger');
  assert.equal(getUrgencyMeta('normal').tone, 'burgundy');
  assert.equal(getBloodGroupTone('O-'), 'crimson');
});
