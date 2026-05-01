-- ══════════════════════════════════════════
--  MIGRATION — Base de données existante
--  Coller dans Supabase → SQL Editor → Run
-- ══════════════════════════════════════════

-- Ajout des colonnes GitHub et Live Demo
alter table projects add column if not exists github_url text;
alter table projects add column if not exists live_url   text;
