-- ══════════════════════════════════════════
--  MIGRATION — Base de données existante
--  Coller dans Supabase → SQL Editor → Run
-- ══════════════════════════════════════════

-- Ajout des colonnes GitHub et Live Demo
alter table projects add column if not exists github_url text;
alter table projects add column if not exists live_url   text;

-- ── Table profile (Profil public / admin/settings) ──────────────────────────
create table if not exists profile (
  id            int primary key default 1,
  name          text default 'Aymane Amri',
  title         text default 'Art Director & Creative Developer',
  bio           text default '',
  email         text default '',
  location      text default 'Paris, France',
  instagram_url text default '',
  behance_url   text default '',
  linkedin_url  text default '',
  github_url    text default '',
  updated_at    timestamptz default now(),
  constraint single_row check (id = 1)
);

alter table profile enable row level security;

drop policy if exists "Public read profile" on profile;
drop policy if exists "Admin write profile" on profile;
create policy "Public read profile" on profile for select using (true);
create policy "Admin write profile" on profile for all    using (true) with check (true);

insert into profile (id) values (1) on conflict do nothing;
