-- Migration 0002: Enforce Admin & Super Admin Only Donor Verification
-- Additive and non-destructive: sets default is_verified_donor = false for all newly created donor accounts.

alter table public.donors
  alter column is_verified_donor set default false;

-- Validation query: inspect verified vs unverified donor counts
select
  count(*) filter (where is_verified_donor = true) as verified_donors,
  count(*) filter (where is_verified_donor = false) as unverified_donors
from public.donors;
