# Security Summary

**Reviewed Files**: 38
**Issues Resolved**: 6

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Cross-Site Request Forgery Protection | `server.ts` | 1389 | State-changing `/api` routes accepted `sondhani_session` cookies without checking request `Origin`, `Referer`, or `Sec-Fetch-Site`. | High | Fixed | Added same-origin verification middleware for all `POST`, `PUT`, `PATCH`, and `DELETE` requests to `/api/*`, blocking cross-site origins and cookie-only mutations lacking same-origin headers. |
| Suspended Account Session Bypass | `server.ts` | 1237 | Suspended accounts were only rejected in `requireAuth`, allowing suspended tokens to resolve as signed-in on `/api/bootstrap`, `/api/leaderboard`, `/api/requests`, and contact-request routes. | High | Fixed | Updated `resolveSession` to return `null` when `accountStatus === 'suspended'`, ensuring optional-session routes treat suspended accounts as unauthenticated while `requireAuth` continues returning `403`. |
| First-Run Super Admin Claim Guard | `server.ts` | 1631 | When `SUPER_ADMIN_EMAIL` was configured in environment variables, any early signup with `claimSuperAdmin: true` could still claim `super_admin` before the designated account signed up. | High | Fixed | Restricted `claimSuperAdmin` self-bootstrap (and the `bootstrapNeedsSuperAdmin` flag) to instances where `SUPER_ADMIN_EMAIL` is not explicitly configured and no Super Admin exists yet. |
| Pending Donation & Certificate Privacy Scoping | `server.ts` | 2089 | In preview mode, `/api/bootstrap` exposed all donors' pending/rejected donation records and notes to any signed-in user, and exposed certificates for `private` and suspended donors in both preview and database modes. | Medium | Fixed | Scoped preview `donationRecords` to match database rules (own records or verified records only, full view for staff) and filtered `/api/bootstrap` `certificates` to visible directory donors. |
| Private Donor Contact Enumeration | `server.ts` | 2701 | `POST /api/donors/:id/contact-request` notified `private` donors and returned their full name in the response, revealing private donor existence and identity to unauthenticated callers. | Medium | Fixed | Rejected contact requests targeting `private` donors for non-staff/non-owner callers with `404` and masked donor names in confirmation responses when contact details are limited or hidden. |
| Phone Link Sanitization | `src/components/blood/EmergencyDetailModal.tsx` | 21 | Raw phone strings were interpolated directly into `tel:` links without stripping unexpected non-phone characters. | Low | Fixed | Added `sanitizeTelHref` to strip everything except digits and `+` before constructing `tel:` URIs. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Password Hashing & Token Integrity | `server.ts` | Passwords use random 16-byte salts with `scrypt` timing-safe verification (`crypto.timingSafeEqual`), and local fallback tokens are HMAC-SHA256 signed and revoked on logout. |
| Session Cookies & Headers | `server.ts` | Session cookies use `HttpOnly`, `SameSite=None`/`Lax`, `Secure` on HTTPS, and `helmet` security headers alongside rate limiting on auth and public submission routes. |
| Role & Ownership Enforcement | `server.ts` | All admin and super-admin routes enforce `requireAuth` plus `requireAdmin`/`requireSuperAdmin`, preventing self-suspension or demoting the last remaining Super Admin. |
| Theme & Copy Validation | `server.ts` | `sanitizeSiteSettingsInput` validates hex color tokens, whitelists font families, and clamps typography scale and border radius server-side before persistence. |
| Database Queries & Client Rendering | `server.ts` | Uses Supabase parameterized query builders and React's auto-escaped JSX text bindings with zero raw HTML sinks or dynamic code evaluation. |

## PoC Verification

### Cross-Site Cookie Mutations Blocked
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Cross-Origin Request Check on Cookie Sessions |
| Impact | High |
| Affected File | `server.ts:1389` |
| Test Scenario | `POST /api/requests` or `PATCH /api/donors/me` sent with a valid `sondhani_session` cookie and `Origin: https://attacker.example` |

#### How It Was Fixed
Added Express middleware on `/api` for all mutating HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`) that rejects `Sec-Fetch-Site: cross-site`, rejects mismatched `Origin` or `Referer` headers, and requires same-origin verification whenever a request authenticates via cookie without an `Authorization: Bearer` header.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | A cross-site `POST` request arrives at `/api` carrying `sondhani_session` and `Origin: https://attacker.example` | Enters `/api` middleware (`server.ts:1390`) |
| 2 | Middleware reads `originHeader` and compares against `requestHost` via `urlMatchesRequestHost` (`server.ts:1404-1410`) | Mismatch detected; returns HTTP `403 Cross-origin request rejected.` |
| 3 | Protected mutation handler is never reached | **Handled Safely** |

#### Conclusion
**Fix Verified** - Cross-origin browser requests carrying session cookies cannot execute state-changing API actions.

---

### Suspended Accounts Blocked Across Optional-Session Endpoints
#### Summary
| Field | Value |
|---|---|
| Issue Type | Incomplete Account Suspension Enforcement |
| Impact | High |
| Affected File | `server.ts:1237` |
| Test Scenario | A suspended donor token sent in `GET /api/bootstrap` or `POST /api/requests` |

#### How It Was Fixed
Split session resolution into `resolveSessionRaw` (used by `requireAuth` to return an explicit `403` suspension message, and by `/api/auth/logout` to revoke tokens) and `resolveSession`, which returns `null` whenever `accountStatus === 'suspended'`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Suspended user token arrives at `GET /api/bootstrap` (`server.ts:2049`) | Calls `resolveSession(req)` |
| 2 | `resolveSession` checks `session.authUser.accountStatus === 'suspended'` (`server.ts:1240-1245`) | Returns `null` (`viewer = null`, `session = null`) |
| 3 | Response masks requester phones, returns `sessionUser: null`, and withholds signed-in donor data | **Handled Safely** |

#### Conclusion
**Fix Verified** - Suspended users can no longer inspect signed-in data or appear authenticated on public or optional-session routes.

---

### Super Admin Self-Claim Disabled When `SUPER_ADMIN_EMAIL` Is Set
#### Summary
| Field | Value |
|---|---|
| Issue Type | First-Run Privilege Claim Override |
| Impact | High |
| Affected File | `server.ts:1631`, `server.ts:1776` |
| Test Scenario | `POST /api/auth/signup` with `{ "email": "other@szmc.edu.bd", "claimSuperAdmin": true }` while `SUPER_ADMIN_EMAIL` is set |

#### How It Was Fixed
Added `!superAdminEmail` to the `claimSuperAdmin` condition in both the Supabase and preview signup branches, and to `bootstrapNeedsSuperAdmin` in `/api/bootstrap`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request arrives at `POST /api/auth/signup` with `claimSuperAdmin: true` | Enters role assignment check (`server.ts:1630`, `server.ts:1775`) |
| 2 | `superAdminEmail` is defined and `email !== superAdminEmail`, so `!superAdminEmail` evaluates to `false` | `assignedRole` evaluates to `'donor'` |
| 3 | New account is created with standard donor permissions only | **Handled Safely** |

#### Conclusion
**Fix Verified** - Arbitrary accounts cannot claim Super Admin privileges when an administrator email is configured via environment variables.

---

### Private Donor and Unverified Donation Data Scoped Properly
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unauthorized Data & Identity Exposure |
| Impact | Medium |
| Affected File | `server.ts:2089`, `server.ts:2701` |
| Test Scenario | `POST /api/donors/:privateId/contact-request` or ordinary signed-in `GET /api/bootstrap` |

#### How It Was Fixed
Blocked non-staff/non-owner contact requests against `private` donors with `404`, masked `limited`/`hide_contact` recipient names in confirmation text, filtered preview `donationRecords` to hide other users' pending/rejected records, and filtered `/api/bootstrap` `certificates` to visible directory donors.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Unauthenticated user calls `POST /api/donors/:privateId/contact-request` (`server.ts:2676`) | Fetches donor and checks privacy guard (`server.ts:2701`) |
| 2 | `targetDonor.privacyLevel === 'private' && !isStaff && !isSelf` matches | Returns HTTP `404 Donor not found.` without creating notifications or revealing donor name |
| 3 | Standard donor calls `GET /api/bootstrap` (`server.ts:2089`) | Receives only own or verified donation records and visible donors' certificates |

#### Conclusion
**Fix Verified** - Private donors and unverified submission records remain protected from directory enumeration and cross-user leakage.
