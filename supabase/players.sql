-- Запусти в Supabase SQL Editor

create table if not exists players (
  id          text primary key,
  nickname    text not null,
  name        text default '',
  age         int  default null,
  team        text default '',
  avatar      text default '',
  kills       int  default 0,
  deaths      int  default 0,
  assists     int  default 0,
  headshots   int  default 0,
  hs_entries  jsonb default '[]'::jsonb,
  adr_entries jsonb default '[]'::jsonb,
  matches     int  default 0,
  created_at  timestamp default now()
);

-- Если таблица уже существует — добавить новые колонки
alter table players add column if not exists hs_entries  jsonb default '[]'::jsonb;
alter table players add column if not exists name        text  default '';
alter table players add column if not exists age         int   default null;
alter table players add column if not exists team        text  default '';
alter table players add column if not exists telegram    text  default '';
alter table players add column if not exists avatar      text  default '';
alter table players add column if not exists adr_entries jsonb default '[]'::jsonb;

alter table players enable row level security;

-- Политики (пересоздаём на случай если уже существуют)
drop policy if exists "Public read players"  on players;
drop policy if exists "Admin insert players" on players;
drop policy if exists "Admin update players" on players;
drop policy if exists "Admin delete players" on players;
drop policy if exists "Allow insert players" on players;
drop policy if exists "Allow update players" on players;
drop policy if exists "Allow delete players" on players;

create policy "Public read players"   on players for select using (true);
create policy "Allow insert players"  on players for insert with check (true);
create policy "Allow update players"  on players for update using (true);
create policy "Allow delete players"  on players for delete using (true);
