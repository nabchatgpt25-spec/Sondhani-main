import test from 'node:test';
import assert from 'node:assert/strict';
import type { AuthUser, BloodRequest } from '../types.ts';
import {
  canViewerSeeRequestPhone,
  escapeIlikeLiteral,
  isPhoneMasked,
  maskPhone,
  sanitizeImageUrl,
  sanitizeRequestForViewer,
} from './security.ts';

const baseRequest: BloodRequest = {
  id: 'req-test-1',
  requesterName: 'Md. Karim',
  requesterDonorId: 'donor-owner',
  contactPhone: '01712345678',
  bloodGroup: 'O+',
  unitsRequired: 2,
  hospitalLocation: 'SZMC Ward 4',
  requiredDate: '2026-12-20',
  requiredTime: '14:00',
  urgency: 'critical',
  status: 'verified',
  createdAt: '2026-12-14T10:00:00.000Z',
  responsesCount: 1,
};

const strangerViewer: Pick<AuthUser, 'role' | 'donorId'> = {
  role: 'donor',
  donorId: 'donor-other',
};

const ownerViewer: Pick<AuthUser, 'role' | 'donorId'> = {
  role: 'donor',
  donorId: 'donor-owner',
};

const adminViewer: Pick<AuthUser, 'role' | 'donorId'> = {
  role: 'admin',
  donorId: 'donor-admin',
};

test('escapeIlikeLiteral escapes %, _, and backslashes safely', () => {
  assert.equal(escapeIlikeLiteral('SDN-%_\\01'), 'SDN-\\%\\_\\\\01');
  assert.equal(escapeIlikeLiteral('SDN-CERT-2026-000142'), 'SDN-CERT-2026-000142');
});

test('sanitizeImageUrl allows internal upload paths and HTTPS URLs, rejects HTTP and script URLs', () => {
  assert.equal(sanitizeImageUrl('https://cdn.example.com/a.png'), 'https://cdn.example.com/a.png');
  assert.equal(sanitizeImageUrl('/api/uploads/preview/123.png'), '/api/uploads/preview/123.png');
  assert.equal(sanitizeImageUrl('/api/uploads/proof?path=u1%2Fslip.pdf'), '/api/uploads/proof?path=u1%2Fslip.pdf');
  assert.equal(sanitizeImageUrl('http://cdn.example.com/a.png'), undefined);
  assert.equal(sanitizeImageUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeImageUrl('data:image/png;base64,AAAA'), undefined);
});

test('sanitizeRequestForViewer masks requester phone for unauthenticated and non-pledged donors', () => {
  const anonView = sanitizeRequestForViewer(baseRequest, null, false);
  assert.equal(isPhoneMasked(anonView.contactPhone), true);
  assert.equal(anonView.requesterDonorId, undefined);

  const nonPledgedView = sanitizeRequestForViewer(baseRequest, strangerViewer, false);
  assert.equal(nonPledgedView.contactPhone, maskPhone('01712345678'));
  assert.equal(nonPledgedView.requesterDonorId, undefined);
});

test('sanitizeRequestForViewer reveals phone for pledged donors on open requests, owners, and admins', () => {
  const pledgedOpen = sanitizeRequestForViewer(baseRequest, strangerViewer, true);
  assert.equal(pledgedOpen.contactPhone, '01712345678');
  assert.equal(pledgedOpen.requesterDonorId, undefined);

  const pledgedClosed = sanitizeRequestForViewer({ ...baseRequest, status: 'fulfilled' }, strangerViewer, true);
  assert.equal(isPhoneMasked(pledgedClosed.contactPhone), true);

  const ownerView = sanitizeRequestForViewer(baseRequest, ownerViewer, false);
  assert.equal(ownerView.contactPhone, '01712345678');
  assert.equal(ownerView.requesterDonorId, 'donor-owner');

  const adminView = sanitizeRequestForViewer(baseRequest, adminViewer, false);
  assert.equal(adminView.contactPhone, '01712345678');
  assert.equal(adminView.requesterDonorId, 'donor-owner');

  assert.equal(canViewerSeeRequestPhone(baseRequest, strangerViewer, true), true);
  assert.equal(canViewerSeeRequestPhone(baseRequest, strangerViewer, false), false);
});
