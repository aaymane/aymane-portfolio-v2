-- ══════════════════════════════════════════
--  SCHEMA PORTFOLIO V2
--  NOUVEAU PROJET : coller tout ce fichier
--  PROJET EXISTANT : utiliser MIGRATION.sql
-- ══════════════════════════════════════════

create table if not exists projects (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  category     text not null,
  year         text not null,
  description  text default '',
  tags         text[] default '{}',
  color        text default '#8b5cf6',
  cover_url    text,
  github_url   text,
  live_url     text,
  order_index  int default 0,
  created_at   timestamptz default now()
);

alter table projects enable row level security;

drop policy if exists "Public read" on projects;
drop policy if exists "Admin write" on projects;
create policy "Public read" on projects for select using (true);
create policy "Admin write" on projects for all    using (true) with check (true);

-- Storage
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict do nothing;

drop policy if exists "Upload" on storage.objects;
drop policy if exists "Read"   on storage.objects;
drop policy if exists "Delete" on storage.objects;
create policy "Upload" on storage.objects for insert with check (bucket_id = 'portfolio');
create policy "Read"   on storage.objects for select using  (bucket_id = 'portfolio');
create policy "Delete" on storage.objects for delete using  (bucket_id = 'portfolio');

-- ── Table profile (ligne unique, id=1) ─────────────────────────────────────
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

drop policy if exists "Public read profile"  on profile;
drop policy if exists "Admin write profile"  on profile;
create policy "Public read profile" on profile for select using (true);
create policy "Admin write profile" on profile for all    using (true) with check (true);

-- Ligne initiale (ignorée si déjà présente)
insert into profile (id) values (1) on conflict do nothing;

-- Démo (ignoré si les projets existent déjà)
insert into projects (title, category, year, description, tags, color, order_index) values
  ('Noir Lumière',   'Direction Artistique', '2024', 'Campagne identitaire pour une maison de luxe parisienne.', array['Luxe','Editorial'], '#8b5cf6', 0),
  ('Pulse Festival', 'Motion Design',        '2024', 'Identité et motion design pour un festival électronique.', array['Motion','Music'],    '#06b6d4', 1),
  ('Studio Miroir',  'Identité Visuelle',    '2023', 'Système d''identité complet pour un studio créatif.',      array['Logo','Charte'],     '#10b981', 2),
  ('Manifold',       'Développement',        '2024', 'WebGL experience pour une agence créative.',               array['WebGL','Three.js'],   '#f97316', 3)
on conflict do nothing;
