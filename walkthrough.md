# Security Summary

**Reviewed Files**: 42
**Issues Resolved**: 10

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Direct RPC Function Execution | `supabase/schema.sql`, `supabase/migrations/0003_grant_service_role_and_reload.sql` | 793 | `approve_donation_tx` ran with elevated owner privileges and lacked an explicit `REVOKE ALL` from `public`, `anon`, and `authenticated`, leaving it callable directly via the Supabase REST RPC endpoint. | High | Fixed | Revoked `EXECUTE` on `approve_donation_tx` from `public`, `anon`, and `authenticated` and restricted execution strictly to `service_role`. |
| Unverified Email & Table Default Privileges in RLS | `supabase/schema.sql`, `supabase/migrations/0003_grant_service_role_and_reload.sql` | 551 | `auth_read_own_donor` matched JWT email without requiring `email_verified = true`, and Supabase's schema default privileges were not explicitly revoked on non-public tables. | High | Fixed | Added `REVOKE ALL` from `public`, `anon`, and `authenticated` across all 17 RLS-enabled tables, limited direct `SELECT` grants strictly to `donors`, `notices`, and `site_settings`, and required verified JWT email in `auth_read_own_donor`. |
| Existing Profile & Staff Account Claim on Sign Up | `server.ts` | 1994 | `/api/auth/signup` called `supabase.auth.admin.createUser` with auto-confirm before checking if `donors` already had a profile with that email, allowing an unauthenticated user to register under a pre-seeded staff email and adopt that profile on login. | High | Fixed | Checked `donors` (and preview records) for existing email before creating an Auth account, enforced `email_confirmed_at` and `authUserId` ownership checks during login, blocked unlinked privileged role adoption, and serialized first-run Super Admin claim checks. |
| Auth Lookup Fallback & Non-Staff Privacy Scoping | `server.ts` | 1182, 2472 | `findDonorByAuthOrEmail` fell back to in-memory seed records even when Supabase was live, and `/api/bootstrap` included inactive notices, admin emails in `siteSettings.updatedBy`, and other donors' `proofUrl` paths for non-staff viewers. | Medium | Fixed | Removed the memory fallback from `findDonorByAuthOrEmail`, switched email lookups to escaped case-insensitive matching, and scrubbed non-own `proofUrl`, inactive `notices`, and `updatedBy` for non-staff responses. |
| Cross-Site Request Forgery Protection | `server.ts` | 1433 | State-changing `/api` routes accepted `sondhani_session` cookies without checking request `Origin`, `Referer`, or `Sec-Fetch-Site`. | High | Fixed | Added same-origin verification middleware for all `POST`, `PUT`, `PATCH`, and `DELETE` requests to `/api/*`, blocking cross-site origins and cookie-only mutations lacking same-origin headers. |
| Suspended Account Session Bypass | `server.ts` | 1280 | Suspended accounts were only rejected in `requireAuth`, allowing suspended tokens to resolve as signed-in on `/api/bootstrap`, `/api/leaderboard`, `/api/requests`, and contact-request routes. | High | Fixed | Updated `resolveSession` to return `null` when `accountStatus === 'suspended'`, ensuring optional-session routes treat suspended accounts as unauthenticated while `requireAuth` continues returning `403`. |
| First-Run Super Admin Claim Guard | `server.ts` | 2021 | When `SUPER_ADMIN_EMAIL` was configured in environment variables, any early signup with `claimSuperAdmin: true` could still claim `super_admin` before the designated account signed up. | High | Fixed | Restricted `claimSuperAdmin` self-bootstrap (and the `bootstrapNeedsSuperAdmin` flag) to instances where `SUPER_ADMIN_EMAIL` is not explicitly configured and no Super Admin exists yet. |
| Pending Donation & Certificate Privacy Scoping | `server.ts` | 2472 | In preview mode, `/api/bootstrap` exposed all donors' pending/rejected donation records and notes to any signed-in user, and exposed certificates for `private` and suspended donors in both preview and database modes. | Medium | Fixed | Scoped preview `donationRecords` to match database rules (own records or verified records only, full view for staff) and filtered `/api/bootstrap` `certificates` to visible directory donors. |
| Private Donor Contact Enumeration | `server.ts` | 3080 | `POST /api/donors/:id/contact-request` notified `private` donors and returned their full name in the response, revealing private donor existence and identity to unauthenticated callers. | Medium | Fixed | Rejected contact requests targeting `private` donors for non-staff/non-owner callers with `404` and masked donor names in confirmation responses when contact details are limited or hidden. |
| Phone Link Sanitization | `src/components/blood/EmergencyDetailModal.tsx` | 21 | Raw phone strings were interpolated directly into `tel:` links without stripping unexpected non-phone characters. | Low | Fixed | Added `sanitizeTelHref` to strip everything except digits and `+` before constructing `tel:` URIs. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Row-Level Security & Database Privileges | `supabase/schema.sql`, `supabase/migrations/0003_grant_service_role_and_reload.sql` | All 17 tables have RLS enabled with `service_role` backend policies, direct `public`/`anon`/`authenticated` table privileges revoked by default, and private proof storage protected via signed URLs (`donation-proofs` bucket `public: false`). |
| Password Hashing & Token Integrity | `server.ts` | Passwords use random 16-byte salts with `scrypt` timing-safe verification (`crypto.timingSafeEqual`), and local fallback tokens are HMAC-SHA256 signed and revoked on logout. |
| Session Cookies & Headers | `server.ts` | Session cookies use `HttpOnly`, `SameSite=None`/`Lax`, `Secure` on HTTPS, and `helmet` security headers alongside rate limiting on auth and public submission routes. |
| Role & Ownership Enforcement | `server.ts` | All admin and super-admin routes enforce `requireAuth` plus `requireAdmin`/`requireSuperAdmin`, preventing self-suspension or demoting the last remaining Super Admin. |
| Theme & Copy Validation | `server.ts` | `sanitizeSiteSettingsInput` validates hex color tokens, whitelists font families, and clamps typography scale and border radius server-side before persistence. |
| Database Queries & Client Rendering | `server.ts`, `src/` | Uses Supabase parameterized query builders and React's auto-escaped JSX text bindings with zero raw HTML sinks, no browser storage of tokens, and zero package audit findings (`bun audit`: 0 across 322 packages). |

## PoC Verification

### Direct Supabase RPC Donation Approval Blocked
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Execute Restriction on Elevated Database Function |
| Impact | High |
| Affected File | `supabase/schema.sql:793`, `supabase/migrations/0003_grant_service_role_and_reload.sql:78` |
| Test Scenario | Direct Supabase PostgREST call `POST /rest/v1/rpc/approve_donation_tx` using the public anon key or a standard authenticated user token |

#### How It Was Fixed
Added explicit `REVOKE ALL ON FUNCTION public.approve_donation_tx(text, text, text, text) FROM public, anon, authenticated` before granting execute rights solely to `service_role`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Direct PostgREST RPC request arrives with `anon` or `authenticated` role | PostgreSQL checks function `EXECUTE` ACL |
| 2 | Explicit `REVOKE ALL ... FROM public, anon, authenticated` (`supabase/schema.sql:793`) denies role execution | Request rejected with permission denied (`42501`) |
| 3 | Database state remains unchanged; only Express `requireAdmin` routes calling via `service_role` can execute it | **Handled Safely** |

#### Conclusion
**Fix Verified** - Unprivileged callers can no longer invoke `approve_donation_tx` directly against Supabase.

---

### Existing Donor & Staff Account Hijack Blocked on Sign Up and Login
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unchecked Pre-Existing Email Registration & Privilege Adoption |
| Impact | High |
| Affected File | `server.ts:1994`, `server.ts:2272` |
| Test Scenario | `POST /api/auth/signup` with a pre-existing staff email (`dr.fahim@szmc.edu.bd`) followed by `POST /api/auth/login` |

#### How It Was Fixed
Added a pre-signup lookup in `donors` (case-insensitive) that rejects duplicate emails with `409 Conflict` before calling `supabase.auth.admin.createUser`, added `email_confirmed_at` and `authUserId` ownership checks in `POST /api/auth/login`, blocked unlinked privileged role adoption, and removed the in-memory fallback from `findDonorByAuthOrEmail`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Sign-up payload arrives at `POST /api/auth/signup` with an email already present in `donors` | `findDonorByAuthOrEmail(supabase, '', email)` runs (`server.ts:1994`) |
| 2 | Matching donor row is found before `supabase.auth.admin.createUser` is invoked | Returns HTTP `409` without creating a Supabase Auth account |
| 3 | On login, `email_confirmed_at`, `authUserId` mismatch, and unlinked staff guards (`server.ts:2272-2290`) enforce ownership | **Handled Safely** |

#### Conclusion
**Fix Verified** - Unauthenticated callers cannot claim pre-existing donor or staff profiles by registering with their email addresses.

---

### Cross-Site Cookie Mutations Blocked
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Cross-Origin Request Check on Cookie Sessions |
| Impact | High |
| Affected File | `server.ts:1433` |
| Test Scenario | `POST /api/requests` or `PATCH /api/donors/me` sent with a valid `sondhani_session` cookie and `Origin: https://attacker.example` |

#### How It Was Fixed
Added Express middleware on `/api` for all mutating HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`) that rejects `Sec-Fetch-Site: cross-site`, rejects mismatched `Origin` or `Referer` headers, and requires same-origin verification whenever a request authenticates via cookie without an `Authorization: Bearer` header.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | A cross-site `POST` request arrives at `/api` carrying `sondhani_session` and `Origin: https://attacker.example` | Enters `/api` middleware (`server.ts:1433`) |
| 2 | Middleware reads `originHeader` and compares against `requestHost` via `urlMatchesRequestHost` (`server.ts:1447-1452`) | Mismatch detected; returns HTTP `403 Cross-origin request rejected.` |
| 3 | Protected mutation handler is never reached | **Handled Safely** |

#### Conclusion
**Fix Verified** - Cross-origin browser requests carrying session cookies cannot execute state-changing API actions.
