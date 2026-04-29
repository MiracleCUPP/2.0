-- ============================================================
-- SECURITY.SQL — Запусти это СРАЗУ в Supabase SQL Editor
-- Закрывает все таблицы от записи посторонними
-- ============================================================
-- Суть: публичный anon-ключ есть у всех пользователей сайта.
-- Без RLS они могут DELETE/INSERT/UPDATE напрямую через API.
-- Эти политики разрешают ЧИТАТЬ всем, а ПИСАТЬ — только
-- залогиненному администратору (Supabase Auth).
-- ============================================================


-- ────────────────────────────────────────────────────────────
-- PLAYERS
-- ────────────────────────────────────────────────────────────
alter table players enable row level security;

drop policy if exists "Public read players"   on players;
drop policy if exists "Allow insert players"  on players;
drop policy if exists "Allow update players"  on players;
drop policy if exists "Allow delete players"  on players;
drop policy if exists "Admin insert players"  on players;
drop policy if exists "Admin update players"  on players;
drop policy if exists "Admin delete players"  on players;

create policy "Public read players"
  on players for select using (true);

create policy "Admin insert players"
  on players for insert
  with check (auth.role() = 'authenticated');

create policy "Admin update players"
  on players for update
  using (auth.role() = 'authenticated');

create policy "Admin delete players"
  on players for delete
  using (auth.role() = 'authenticated');


-- ────────────────────────────────────────────────────────────
-- TOURNAMENTS
-- ────────────────────────────────────────────────────────────
alter table tournaments enable row level security;

drop policy if exists "Public read tournaments"  on tournaments;
drop policy if exists "Allow insert tournaments" on tournaments;
drop policy if exists "Allow update tournaments" on tournaments;
drop policy if exists "Allow delete tournaments" on tournaments;
drop policy if exists "Admin insert tournaments" on tournaments;
drop policy if exists "Admin update tournaments" on tournaments;
drop policy if exists "Admin delete tournaments" on tournaments;

create policy "Public read tournaments"
  on tournaments for select using (true);

create policy "Admin insert tournaments"
  on tournaments for insert
  with check (auth.role() = 'authenticated');

create policy "Admin update tournaments"
  on tournaments for update
  using (auth.role() = 'authenticated');

create policy "Admin delete tournaments"
  on tournaments for delete
  using (auth.role() = 'authenticated');


-- ────────────────────────────────────────────────────────────
-- NEWS
-- ────────────────────────────────────────────────────────────
alter table news enable row level security;

drop policy if exists "Public read news"   on news;
drop policy if exists "Allow insert news"  on news;
drop policy if exists "Allow update news"  on news;
drop policy if exists "Allow delete news"  on news;
drop policy if exists "Admin insert news"  on news;
drop policy if exists "Admin update news"  on news;
drop policy if exists "Admin delete news"  on news;

create policy "Public read news"
  on news for select using (true);

create policy "Admin insert news"
  on news for insert
  with check (auth.role() = 'authenticated');

create policy "Admin update news"
  on news for update
  using (auth.role() = 'authenticated');

create policy "Admin delete news"
  on news for delete
  using (auth.role() = 'authenticated');


-- ────────────────────────────────────────────────────────────
-- APPLICATIONS
-- Особый случай: анонимный пользователь должен СОЗДАВАТЬ заявку
-- (форма на сайте), но не может читать чужие / удалять / менять.
-- ────────────────────────────────────────────────────────────
alter table applications enable row level security;

drop policy if exists "Public read applications"   on applications;
drop policy if exists "Allow insert applications"  on applications;
drop policy if exists "Allow update applications"  on applications;
drop policy if exists "Allow delete applications"  on applications;
drop policy if exists "Admin read applications"    on applications;
drop policy if exists "Admin insert applications"  on applications;
drop policy if exists "Admin update applications"  on applications;
drop policy if exists "Admin delete applications"  on applications;
drop policy if exists "Anon insert applications"   on applications;

-- Анонимный посетитель может только отправить заявку
create policy "Anon insert applications"
  on applications for insert
  with check (true);

-- Читать, редактировать, удалять — только администратор
create policy "Admin read applications"
  on applications for select
  using (auth.role() = 'authenticated');

create policy "Admin update applications"
  on applications for update
  using (auth.role() = 'authenticated');

create policy "Admin delete applications"
  on applications for delete
  using (auth.role() = 'authenticated');


-- ────────────────────────────────────────────────────────────
-- SETTINGS
-- ────────────────────────────────────────────────────────────
alter table settings enable row level security;

drop policy if exists "Public read settings"  on settings;
drop policy if exists "Allow insert settings" on settings;
drop policy if exists "Allow update settings" on settings;
drop policy if exists "Allow delete settings" on settings;
drop policy if exists "Admin insert settings" on settings;
drop policy if exists "Admin update settings" on settings;
drop policy if exists "Admin delete settings" on settings;

create policy "Public read settings"
  on settings for select using (true);

create policy "Admin insert settings"
  on settings for insert
  with check (auth.role() = 'authenticated');

create policy "Admin update settings"
  on settings for update
  using (auth.role() = 'authenticated');

create policy "Admin delete settings"
  on settings for delete
  using (auth.role() = 'authenticated');
