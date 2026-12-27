-- ============================================================================
-- The Little Gift Atelier — Hardened Supabase Migration (Safe & Idempotent)
-- ============================================================================
-- Architecture:
--   • ZERO direct browser access to Supabase tables or Storage listing/queries.
--   • All gift reads, creates, updates, deletes, and upload authorizations go
--     strictly through server-side Netlify Functions holding
--     SUPABASE_SERVICE_ROLE_KEY.
--   • Large audio uploads (up to 10 MB) use short-lived, single-path signed
--     upload URLs minted by the server, then verified server-side for real file
--     size and binary magic bytes before being registered in public.gift_media.
--   • No user login, OAuth, password, or account registration is required
--     for either creators or recipients.
--   • Gift creators receive a private edit token (stored hashed server-side)
--     to securely edit, upload media to, or delete their own gift.
--   • Recipients open /gift/<id> without logging in; the server validates the
--     ID, strips edit_token_hash, and mints short-lived signed read URLs.
--   • Custom letter closings (payload.letter.closingText) and all letter/gift
--     settings are stored inside public.gifts.payload (jsonb) so existing
--     databases remain 100% compatible without extra columns.
--
-- Safety guarantees for existing databases:
--   • Safe to run on both fresh databases and existing installations.
--   • Does NOT delete any existing rows or overwrite existing values in
--     public.gifts. (If an older table is missing a column, Postgres fills only
--     the newly added column with its safe default.)
--   • New CHECK constraints on public.gifts are added as NOT VALID so legacy
--     test rows never abort this migration, while ALL new inserts/updates are
--     strictly enforced. (Manual validation query included at the bottom.)
--   • On storage.objects, NO policy is ever dropped solely by name. A policy
--     is removed ONLY after verifying every active USING / WITH CHECK clause
--     exclusively targets the 'gift-media' bucket. Unrelated, multi-bucket,
--     negated, OR-based, or ambiguous policies are left untouched and raise a
--     NOTICE for manual review.
--
-- Run this file manually in the Supabase SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Core gifts table (fresh install)
create table if not exists public.gifts (
  id text primary key,
  occasion text not null default 'valentine',
  title text not null default 'A Little Gift',
  recipient_name text not null default '',
  sender_name text not null default '',
  payload jsonb not null default '{}'::jsonb,
  edit_token_hash text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Upgrade existing public.gifts tables safely without losing data
alter table public.gifts add column if not exists occasion text not null default 'valentine';
alter table public.gifts add column if not exists title text not null default 'A Little Gift';
alter table public.gifts add column if not exists recipient_name text not null default '';
alter table public.gifts add column if not exists sender_name text not null default '';
alter table public.gifts add column if not exists payload jsonb not null default '{}'::jsonb;
alter table public.gifts add column if not exists edit_token_hash text not null default '';
alter table public.gifts add column if not exists created_at timestamptz not null default now();
alter table public.gifts add column if not exists updated_at timestamptz not null default now();

-- Enforce strict validation constraints on ALL new writes (idempotent & safe
-- for existing legacy rows via NOT VALID; scoped explicitly to public.gifts).
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.gifts'::regclass
      and conname = 'gifts_id_format_chk'
  ) then
    alter table public.gifts
      add constraint gifts_id_format_chk
      check (id ~ '^[A-Za-z0-9_-]{12,32}$') not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.gifts'::regclass
      and conname = 'gifts_token_hash_len_chk'
  ) then
    alter table public.gifts
      add constraint gifts_token_hash_len_chk
      check (edit_token_hash ~ '^[a-f0-9]{64}$') not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.gifts'::regclass
      and conname = 'gifts_payload_size_chk'
  ) then
    alter table public.gifts
      add constraint gifts_payload_size_chk
      -- 2,000,000 bytes gives generous headroom over the server's 1.2 MB compact
      -- JSON limit to account for Postgres jsonb::text whitespace formatting.
      check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 2000000) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.gifts'::regclass
      and conname = 'gifts_title_len_chk'
  ) then
    alter table public.gifts
      add constraint gifts_title_len_chk
      check (char_length(title) between 1 and 120) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.gifts'::regclass
      and conname = 'gifts_names_len_chk'
  ) then
    alter table public.gifts
      add constraint gifts_names_len_chk
      check (char_length(recipient_name) <= 100 and char_length(sender_name) <= 100) not valid;
  end if;
end $$;

-- 2. Media ownership registry (binds every uploaded file to one owning gift)
create table if not exists public.gift_media (
  id uuid primary key default gen_random_uuid(),
  gift_id text not null references public.gifts(id) on delete cascade,
  storage_path text not null unique,
  media_kind text not null,
  mime_type text not null,
  byte_size integer not null,
  created_at timestamptz not null default now(),
  constraint gift_media_kind_chk check (media_kind in ('image', 'audio', 'signature')),
  constraint gift_media_mime_chk check (
    mime_type in (
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'audio/mpeg',
      'audio/wav',
      'audio/ogg',
      'audio/mp4',
      'audio/x-m4a',
      'audio/webm'
    )
  ),
  constraint gift_media_size_chk check (byte_size > 0 and byte_size <= 10485760),
  constraint gift_media_path_owner_chk check (
    starts_with(storage_path, 'gifts/' || gift_id || '/')
    and storage_path !~ '\.\.'
  )
);

create index if not exists idx_gift_media_gift_id on public.gift_media(gift_id);

-- 3. Automatic updated_at maintenance trigger
create or replace function public.set_gift_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_gifts_updated_at on public.gifts;
create trigger trg_gifts_updated_at
  before update on public.gifts
  for each row
  execute function public.set_gift_updated_at();

-- 4. Lock down Row Level Security & table privileges on app tables ONLY
alter table public.gifts enable row level security;
alter table public.gifts force row level security;

alter table public.gift_media enable row level security;
alter table public.gift_media force row level security;

-- Drop ALL existing policies on public.gifts and public.gift_media regardless
-- of what they were previously named (does not touch any other tables).
do $$
declare
  pol record;
begin
  for pol in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('gifts', 'gift_media')
  loop
    execute format('drop policy if exists %I on %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  end loop;
end $$;

-- Revoke direct browser-role access and explicitly grant server access to service_role
revoke all on table public.gifts from public, anon, authenticated;
revoke all on table public.gift_media from public, anon, authenticated;

grant select, insert, update, delete on table public.gifts to service_role;
grant select, insert, update, delete on table public.gift_media to service_role;

-- 5. Hardened private Storage bucket ('gift-media' ONLY)
-- Using public = false prevents directory listing and unauthenticated file guessing.
-- Recipients receive short-lived signed URLs minted by GET /api/gifts/:id.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gift-media',
  'gift-media',
  false,
  10485760,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
    'audio/mp4',
    'audio/x-m4a',
    'audio/webm'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = excluded.allowed_mime_types;

-- Safely remove ONLY storage.objects policies proven to apply exclusively to
-- the 'gift-media' bucket.
-- • NEVER drops any policy solely by its name.
-- • Evaluates active USING (qual) and WITH CHECK clauses separately according
--   to the policy command (SELECT/DELETE -> USING; INSERT -> WITH CHECK;
--   UPDATE/ALL -> USING, plus WITH CHECK when present).
-- • Conservatively rejects any clause containing OR, NOT, CASE, EXISTS, or any
--   other/ambiguous bucket_id condition; leaves the policy untouched and raises
--   a NOTICE for manual review instead of guessing.
-- • Policies unrelated to 'gift-media' are left completely untouched.
do $$
declare
  pol record;
  qual_text text;
  check_text text;
  combined_text text;
  is_legacy_name boolean;
  mentions_gift_media boolean;
  qual_is_exclusive boolean;
  check_is_exclusive boolean;
  can_safely_drop boolean;
  exact_bucket_re constant text :=
    '\ybucket_id\s*=\s*\(?\s*''gift-media''\s*(::\s*(pg_catalog\.)?(text|character varying))?\s*\)?';
  forbidden_logic_re constant text :=
    '\y(or|not|case|exists)\y|bucket_id\s*(<>|!=|!~|~|like|ilike|in\s*\(|any\s*\()|array\s*\[';
  remainder text;
begin
  for pol in
    select policyname, cmd, qual, with_check
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
  loop
    qual_text := lower(btrim(coalesce(pol.qual, '')));
    check_text := lower(btrim(coalesce(pol.with_check, '')));
    combined_text := qual_text || ' ' || check_text;

    is_legacy_name := lower(pol.policyname) in (
      'public read gift media',
      'public upload gift media',
      'public update gift media',
      'public delete gift media'
    );
    mentions_gift_media := combined_text ~ '''gift-media''';

    -- Completely unrelated policies (neither mention 'gift-media' nor use a
    -- legacy template name) are skipped without touching or warning.
    if not mentions_gift_media and not is_legacy_name then
      continue;
    end if;

    -- Validate USING (qual) clause when present / required
    qual_is_exclusive := false;
    if qual_text <> '' then
      if qual_text ~ exact_bucket_re and not (qual_text ~ forbidden_logic_re) then
        remainder := regexp_replace(qual_text, exact_bucket_re, '', 'g');
        if not (remainder ~ '\ybucket_id\y') then
          qual_is_exclusive := true;
        end if;
      end if;
    end if;

    -- Validate WITH CHECK clause when present / required
    check_is_exclusive := false;
    if check_text <> '' then
      if check_text ~ exact_bucket_re and not (check_text ~ forbidden_logic_re) then
        remainder := regexp_replace(check_text, exact_bucket_re, '', 'g');
        if not (remainder ~ '\ybucket_id\y') then
          check_is_exclusive := true;
        end if;
      end if;
    end if;

    -- Require every active clause for the policy's command type to be strictly
    -- scoped to 'gift-media' before allowing deletion.
    can_safely_drop := case pol.cmd
      when 'SELECT' then qual_is_exclusive
      when 'DELETE' then qual_is_exclusive
      when 'INSERT' then check_is_exclusive
      when 'UPDATE' then qual_is_exclusive and (check_text = '' or check_is_exclusive)
      when 'ALL'    then qual_is_exclusive and (check_text = '' or check_is_exclusive)
      else false
    end;

    if can_safely_drop then
      execute format('drop policy if exists %I on storage.objects', pol.policyname);
      raise notice 'Dropped verified gift-media-only storage.objects policy: "%" (%)', pol.policyname, pol.cmd;
    else
      raise notice 'MANUAL REVIEW REQUIRED: storage.objects policy "%" (%) was NOT dropped automatically because it could not be verified as exclusively targeting ''gift-media''. (USING: %, WITH CHECK: %)',
        pol.policyname, pol.cmd, coalesce(pol.qual, '<none>'), coalesce(pol.with_check, '<none>');
    end if;
  end loop;
end $$;

-- ============================================================================
-- OPTIONAL MANUAL FOLLOW-UP (Run separately only AFTER inspecting results)
-- ============================================================================
-- 1) Check if any old test rows violate the new constraints:
--    select id, char_length(id) as id_len, char_length(edit_token_hash) as hash_len,
--           char_length(title) as title_len, octet_length(payload::text) as payload_bytes
--    from public.gifts
--    where not (id ~ '^[A-Za-z0-9_-]{12,32}$')
--       or not (edit_token_hash ~ '^[a-f0-9]{64}$')
--       or jsonb_typeof(payload) <> 'object'
--       or octet_length(payload::text) > 2000000
--       or char_length(title) not between 1 and 120
--       or char_length(recipient_name) > 100
--       or char_length(sender_name) > 100;
--
-- 2) Once you have manually migrated or removed any incompatible old test rows,
--    you can mark all constraints VALID:
--    alter table public.gifts validate constraint gifts_id_format_chk;
--    alter table public.gifts validate constraint gifts_token_hash_len_chk;
--    alter table public.gifts validate constraint gifts_payload_size_chk;
--    alter table public.gifts validate constraint gifts_title_len_chk;
--    alter table public.gifts validate constraint gifts_names_len_chk;
--
-- 3) Inspect any remaining storage.objects policies touching gift-media:
--    select policyname, cmd, roles, qual, with_check
--    from pg_policies
--    where schemaname = 'storage' and tablename = 'objects'
--      and (coalesce(qual, '') ilike '%gift-media%' or coalesce(with_check, '') ilike '%gift-media%');
-- ============================================================================
