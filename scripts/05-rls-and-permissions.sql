-- =============================================================
-- Supabase RLS, grants, and storage setup (idempotent)
-- Run this once in SQL editor. Safe to re-run.
-- =============================================================

-- Helper: is_admin() checks active admin by current auth.uid()
create or replace function is_admin() returns boolean
language sql
stable
as $$
  select exists(
    select 1 from admin_users au
    where au.user_id = auth.uid() and au.is_active = true
  );
$$;

-- Base grants (required alongside RLS policies)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Optional: future tables created by postgres role (may be skipped if not permitted)
-- alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;

-- ================ admin_users ======================
alter table admin_users enable row level security;
drop policy if exists "admin upsert by email" on admin_users;
drop policy if exists "admin update by email" on admin_users;
drop policy if exists "admin read active" on admin_users;

create policy "admin upsert by email" on admin_users
for insert with check ( email = auth.jwt() ->> 'email' );

create policy "admin update by email" on admin_users
for update using ( email = auth.jwt() ->> 'email' )
with check ( email = auth.jwt() ->> 'email' );

create policy "admin read active" on admin_users
for select using ( is_active = true );

-- ================ learning_tracks ==================
alter table learning_tracks enable row level security;
drop policy if exists "tracks select" on learning_tracks;
drop policy if exists "tracks i/u/d" on learning_tracks;

create policy "tracks select" on learning_tracks
for select using ( auth.uid() is not null );

create policy "tracks i/u/d" on learning_tracks
for all using ( is_admin() ) with check ( is_admin() );

-- ================ lecturers ========================
alter table lecturers enable row level security;
-- Ensure photo_url exists
alter table lecturers add column if not exists photo_url text;

drop policy if exists "lecturers select" on lecturers;
drop policy if exists "lecturers insert" on lecturers;
drop policy if exists "lecturers update" on lecturers;
drop policy if exists "lecturers delete" on lecturers;

create policy "lecturers select" on lecturers
for select using ( auth.uid() is not null );

create policy "lecturers insert" on lecturers
for insert with check ( is_admin() );

create policy "lecturers update" on lecturers
for update using ( is_admin() ) with check ( is_admin() );

create policy "lecturers delete" on lecturers
for delete using ( is_admin() );

-- ================ Published-content helpers =========
-- Apply same pattern to each content table having is_published

-- ajdal_meetings
alter table ajdal_meetings enable row level security;
drop policy if exists "ajdal select" on ajdal_meetings;
drop policy if exists "ajdal insert" on ajdal_meetings;
drop policy if exists "ajdal update" on ajdal_meetings;
drop policy if exists "ajdal delete" on ajdal_meetings;
create policy "ajdal select" on ajdal_meetings
for select using ( (is_published = true and auth.uid() is not null) or is_admin() );
create policy "ajdal insert" on ajdal_meetings
for insert with check ( is_admin() );
create policy "ajdal update" on ajdal_meetings
for update using ( is_admin() ) with check ( is_admin() );
create policy "ajdal delete" on ajdal_meetings
for delete using ( is_admin() );

-- mortajez_articles
alter table mortajez_articles enable row level security;
drop policy if exists "mortajez_articles select" on mortajez_articles;
drop policy if exists "mortajez_articles insert" on mortajez_articles;
drop policy if exists "mortajez_articles update" on mortajez_articles;
drop policy if exists "mortajez_articles delete" on mortajez_articles;
create policy "mortajez_articles select" on mortajez_articles
for select using ( (is_published = true and auth.uid() is not null) or is_admin() );
create policy "mortajez_articles insert" on mortajez_articles
for insert with check ( is_admin() );
create policy "mortajez_articles update" on mortajez_articles
for update using ( is_admin() ) with check ( is_admin() );
create policy "mortajez_articles delete" on mortajez_articles
for delete using ( is_admin() );

-- mortajez_transcripts
alter table mortajez_transcripts enable row level security;
drop policy if exists "mortajez_transcripts select" on mortajez_transcripts;
drop policy if exists "mortajez_transcripts insert" on mortajez_transcripts;
drop policy if exists "mortajez_transcripts update" on mortajez_transcripts;
drop policy if exists "mortajez_transcripts delete" on mortajez_transcripts;
create policy "mortajez_transcripts select" on mortajez_transcripts
for select using ( (is_published = true and auth.uid() is not null) or is_admin() );
create policy "mortajez_transcripts insert" on mortajez_transcripts
for insert with check ( is_admin() );
create policy "mortajez_transcripts update" on mortajez_transcripts
for update using ( is_admin() ) with check ( is_admin() );
create policy "mortajez_transcripts delete" on mortajez_transcripts
for delete using ( is_admin() );

-- special_diplomas
alter table special_diplomas enable row level security;
drop policy if exists "special_diplomas select" on special_diplomas;
drop policy if exists "special_diplomas insert" on special_diplomas;
drop policy if exists "special_diplomas update" on special_diplomas;
drop policy if exists "special_diplomas delete" on special_diplomas;
create policy "special_diplomas select" on special_diplomas
for select using ( (is_published = true and auth.uid() is not null) or is_admin() );
create policy "special_diplomas insert" on special_diplomas
for insert with check ( is_admin() );
create policy "special_diplomas update" on special_diplomas
for update using ( is_admin() ) with check ( is_admin() );
create policy "special_diplomas delete" on special_diplomas
for delete using ( is_admin() );

-- special_diploma_lectures
alter table special_diploma_lectures enable row level security;
drop policy if exists "special_diploma_lectures select" on special_diploma_lectures;
drop policy if exists "special_diploma_lectures insert" on special_diploma_lectures;
drop policy if exists "special_diploma_lectures update" on special_diploma_lectures;
drop policy if exists "special_diploma_lectures delete" on special_diploma_lectures;
create policy "special_diploma_lectures select" on special_diploma_lectures
for select using ( (is_published = true and auth.uid() is not null) or is_admin() );
create policy "special_diploma_lectures insert" on special_diploma_lectures
for insert with check ( is_admin() );
create policy "special_diploma_lectures update" on special_diploma_lectures
for update using ( is_admin() ) with check ( is_admin() );
create policy "special_diploma_lectures delete" on special_diploma_lectures
for delete using ( is_admin() );

-- zad_alrakb_courses
alter table zad_alrakb_courses enable row level security;
drop policy if exists "zad_courses select" on zad_alrakb_courses;
drop policy if exists "zad_courses insert" on zad_alrakb_courses;
drop policy if exists "zad_courses update" on zad_alrakb_courses;
drop policy if exists "zad_courses delete" on zad_alrakb_courses;
create policy "zad_courses select" on zad_alrakb_courses
for select using ( (is_published = true and auth.uid() is not null) or is_admin() );
create policy "zad_courses insert" on zad_alrakb_courses
for insert with check ( is_admin() );
create policy "zad_courses update" on zad_alrakb_courses
for update using ( is_admin() ) with check ( is_admin() );
create policy "zad_courses delete" on zad_alrakb_courses
for delete using ( is_admin() );

-- zad_alrakb_lectures
alter table zad_alrakb_lectures enable row level security;
drop policy if exists "zad_lectures select" on zad_alrakb_lectures;
drop policy if exists "zad_lectures insert" on zad_alrakb_lectures;
drop policy if exists "zad_lectures update" on zad_alrakb_lectures;
drop policy if exists "zad_lectures delete" on zad_alrakb_lectures;
create policy "zad_lectures select" on zad_alrakb_lectures
for select using ( (is_published = true and auth.uid() is not null) or is_admin() );
create policy "zad_lectures insert" on zad_alrakb_lectures
for insert with check ( is_admin() );
create policy "zad_lectures update" on zad_alrakb_lectures
for update using ( is_admin() ) with check ( is_admin() );
create policy "zad_lectures delete" on zad_alrakb_lectures
for delete using ( is_admin() );

-- fateh_content
alter table fateh_content enable row level security;
drop policy if exists "fateh select" on fateh_content;
drop policy if exists "fateh insert" on fateh_content;
drop policy if exists "fateh update" on fateh_content;
drop policy if exists "fateh delete" on fateh_content;
create policy "fateh select" on fateh_content
for select using ( (is_published = true and auth.uid() is not null) or is_admin() );
create policy "fateh insert" on fateh_content
for insert with check ( is_admin() );
create policy "fateh update" on fateh_content
for update using ( is_admin() ) with check ( is_admin() );
create policy "fateh delete" on fateh_content
for delete using ( is_admin() );

-- media_library
alter table media_library enable row level security;
drop policy if exists "media select" on media_library;
drop policy if exists "media insert" on media_library;
drop policy if exists "media update" on media_library;
drop policy if exists "media delete" on media_library;
create policy "media select" on media_library
for select using ( (is_published = true and auth.uid() is not null) or is_admin() );
create policy "media insert" on media_library
for insert with check ( is_admin() );
create policy "media update" on media_library
for update using ( is_admin() ) with check ( is_admin() );
create policy "media delete" on media_library
for delete using ( is_admin() );

-- STORAGE BUCKET (public-assets)
insert into storage.buckets (id, name, public)
values ('public-assets','public-assets', true)
on conflict (id) do nothing;

drop policy if exists "storage read" on storage.objects;
drop policy if exists "storage insert" on storage.objects;
drop policy if exists "storage update" on storage.objects;
drop policy if exists "storage delete" on storage.objects;

create policy "storage read" on storage.objects
for select using ( bucket_id = 'public-assets' );

create policy "storage insert" on storage.objects
for insert with check ( bucket_id = 'public-assets' and auth.uid() is not null );

create policy "storage update" on storage.objects
for update using ( bucket_id = 'public-assets' and auth.uid() is not null )
with check ( bucket_id = 'public-assets' and auth.uid() is not null );

create policy "storage delete" on storage.objects
for delete using ( bucket_id = 'public-assets' and auth.uid() is not null );

-- Refresh PostgREST schema cache
select pg_notify('pgrst','reload schema');


