import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isBloodCompatible,
  getCompatibleDonorsFor,
  calculateNextEligibilityDate,
  isDateEligible,
  maskPhoneNumber,
  generateCertificateId,
  evaluateDonorEligibility,
  calculateSmartEligibilityCountdown,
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

test('evaluateDonorEligibility computes active cooldown, elapsed reminder, available, and inactive states', () => {
  const activeCooldown = evaluateDonorEligibility(
    {
      availabilityStatus: 'ineligible',
      lastDonationDate: '2026-01-01',
      estimatedNextEligibility: '2026-04-01',
    },
    '2026-02-15'
  );
  assert.equal(activeCooldown.state, 'cooldown');
  assert.equal(activeCooldown.daysElapsed, 45);
  assert.equal(activeCooldown.daysRemaining, 45);
  assert.equal(activeCooldown.percent, 50);
  assert.equal(activeCooldown.readyForReminder, false);

  const elapsedCooldown = evaluateDonorEligibility(
    {
      availabilityStatus: 'ineligible',
      lastDonationDate: '2026-01-01',
      estimatedNextEligibility: '2026-04-01',
    },
    '2026-04-05'
  );
  assert.equal(elapsedCooldown.state, 'cooldown_elapsed');
  assert.equal(elapsedCooldown.daysRemaining, 0);
  assert.equal(elapsedCooldown.percent, 100);
  assert.equal(elapsedCooldown.readyForReminder, true);

  const available = evaluateDonorEligibility(
    { availabilityStatus: 'available', estimatedNextEligibility: 'Ready' },
    '2026-04-05'
  );
  assert.equal(available.state, 'available');
  assert.equal(available.readyForReminder, false);

  const paused = evaluateDonorEligibility(
    { availabilityStatus: 'inactive', estimatedNextEligibility: 'Ready' },
    '2026-04-05'
  );
  assert.equal(paused.state, 'inactive');
  assert.equal(paused.percent, 0);
  assert.equal(paused.readyForReminder, false);
});

test('calculateSmartEligibilityCountdown computes exact days left, history override, custom intervals, and mismatches', () => {
  const feb15Noon = Date.parse('2026-02-15T12:00:00Z');
  const active = calculateSmartEligibilityCountdown(
    {
      availabilityStatus: 'ineligible',
      lastDonationDate: '2026-01-01',
    },
    [],
    90,
    feb15Noon
  );
  assert.equal(active.exactDaysRemaining, 45);
  assert.equal(active.daysElapsed, 45);
  assert.equal(active.nextEligibleDateIso, '2026-04-01');
  assert.equal(active.isEligibleNow, false);
  assert.equal(active.recoveryStage.id, 'iron');
  assert.equal(active.statusMismatch, null);

  // Extended 120-day interval recalculates exact days remaining cleanly
  const extended = calculateSmartEligibilityCountdown(
    {
      availabilityStatus: 'ineligible',
      lastDonationDate: '2026-01-01',
    },
    [],
    120,
    feb15Noon
  );
  assert.equal(extended.exactDaysRemaining, 75);
  assert.equal(extended.nextEligibleDateIso, '2026-05-01');

  // Newer verified history overrides stale donor.lastDonationDate and flags mismatch if marked available
  const mismatch = calculateSmartEligibilityCountdown(
    {
      availabilityStatus: 'available',
      lastDonationDate: '2025-06-01',
    },
    [{ date: '2026-02-14', status: 'verified' }],
    90,
    feb15Noon
  );
  assert.equal(mismatch.resolvedLastDonationDate, '2026-02-14');
  assert.equal(mismatch.exactDaysRemaining, 89);
  assert.equal(mismatch.recoveryStage.id, 'plasma');
  assert.equal(mismatch.statusMismatch, 'marked_available_during_cooldown');

  // First-time donor with no history is eligible immediately
  const firstTimer = calculateSmartEligibilityCountdown(
    { availabilityStatus: 'available' },
    [],
    90,
    feb15Noon
  );
  assert.equal(firstTimer.hasDonationHistory, false);
  assert.equal(firstTimer.exactDaysRemaining, 0);
  assert.equal(firstTimer.isEligibleNow, true);
});
