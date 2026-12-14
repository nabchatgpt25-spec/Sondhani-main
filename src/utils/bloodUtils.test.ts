import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isBloodCompatible,
  getCompatibleDonorsFor,
  calculateNextEligibilityDate,
  isDateEligible,
  maskPhoneNumber,
  generateCertificateId,
} from './bloodUtils.ts';

test('blood compatibility allows O- universal donor and restricts AB+ to AB+', () => {
  assert.equal(isBloodCompatible('O-', 'AB+'), true);
  assert.equal(isBloodCompatible('O-', 'O-'), true);
  assert.equal(isBloodCompatible('AB+', 'O-'), false);
  assert.equal(isBloodCompatible('AB+', 'AB+'), true);
  assert.equal(isBloodCompatible('A+', 'A-'), false);
  assert.equal(isBloodCompatible('A-', 'A+'), true);
});

test('getCompatibleDonorsFor returns exact compatible donor groups', () => {
  assert.deepEqual(getCompatibleDonorsFor('O-'), ['O-']);
  assert.deepEqual(getCompatibleDonorsFor('A-'), ['O-', 'A-']);
  assert.equal(getCompatibleDonorsFor('AB+').length, 8);
});

test('calculateNextEligibilityDate adds standard 90-day deferral period', () => {
  assert.equal(calculateNextEligibilityDate('2026-01-01'), '2026-04-01');
  assert.equal(isDateEligible('2020-01-01'), true);
  assert.equal(isDateEligible('2099-01-01'), false);
});

test('maskPhoneNumber hides middle digits and formats certificate IDs', () => {
  assert.equal(maskPhoneNumber('01712345678'), '017••••••78');
  assert.equal(maskPhoneNumber('123'), '017••••••');
  const year = new Date().getFullYear();
  assert.equal(generateCertificateId(42), `SDN-CERT-${year}-000042`);
});
