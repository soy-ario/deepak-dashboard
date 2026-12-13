-- Dashboard schema. Run once in the Supabase SQL editor (or via scripts/migrate.mjs).

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  created_at timestamptz not null default now(),
  reference_url text,
  script_text text,
  script_file_id text,
  script_approved_at timestamptz,
  intro_file_id text,
  intro_file_name text,
  outro_file_id text,
  outro_file_name text,
  voice_file_id text,
  voice_file_name text,
  voice_seconds double precision,
  voice_approved_at timestamptz,
  final_file_id text,
  final_file_name text,
  final_approved_at timestamptz,
  drive_folder_id text,
  published_at timestamptz,
  assets_deleted_at timestamptz,
  final_deleted_at timestamptz
);

create table if not exists links (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  platform text not null check (platform in ('youtube', 'instagram', 'facebook')),
  kind text not null default 'long' check (kind in ('long', 'short')),
  url text not null,
  views integer,
  likes integer,
  comments integer,
  updated_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists links_project_idx on links(project_id);

create table if not exists settings (
  key text primary key,
  value text not null
);

-- The app talks to Postgres directly with the server-side connection string.
-- Lock the tables away from Supabase's public REST API.
alter table projects enable row level security;
alter table links enable row level security;
alter table settings enable row level security;
