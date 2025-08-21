-- =============================================================
-- ONE-SHOT RESET: remove is_admin() and rebuild RLS with inline EXISTS
-- This script drops any policies that may reference is_admin() using CASCADE
-- then recreates all policies without recursion.
-- =============================================================

begin;

-- 0) Admin table baseline
alter table if exists admin_users enable row level security;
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

-- 1) DROP policies that may depend on is_admin()
-- learning_tracks
drop policy if exists "tracks select" on learning_tracks;
drop policy if exists "tracks i/u/d" on learning_tracks;
alter table if exists learning_tracks enable row level security;

-- lecturers
drop policy if exists "lecturers select" on lecturers;
drop policy if exists "lecturers insert" on lecturers;
drop policy if exists "lecturers update" on lecturers;
drop policy if exists "lecturers delete" on lecturers;
alter table if exists lecturers enable row level security;
alter table if exists lecturers add column if not exists photo_url text;

-- ajdal_meetings
drop policy if exists "ajdal select" on ajdal_meetings;
drop policy if exists "ajdal insert" on ajdal_meetings;
drop policy if exists "ajdal update" on ajdal_meetings;
drop policy if exists "ajdal delete" on ajdal_meetings;
alter table if exists ajdal_meetings enable row level security;

-- mortajez_articles
drop policy if exists "mortajez_articles select" on mortajez_articles;
drop policy if exists "mortajez_articles insert" on mortajez_articles;
drop policy if exists "mortajez_articles update" on mortajez_articles;
drop policy if exists "mortajez_articles delete" on mortajez_articles;
alter table if exists mortajez_articles enable row level security;

-- mortajez_transcripts
drop policy if exists "mortajez_transcripts select" on mortajez_transcripts;
drop policy if exists "mortajez_transcripts insert" on mortajez_transcripts;
drop policy if exists "mortajez_transcripts update" on mortajez_transcripts;
drop policy if exists "mortajez_transcripts delete" on mortajez_transcripts;
alter table if exists mortajez_transcripts enable row level security;

-- special_diplomas
drop policy if exists "special_diplomas select" on special_diplomas;
drop policy if exists "special_diplomas insert" on special_diplomas;
drop policy if exists "special_diplomas update" on special_diplomas;
drop policy if exists "special_diplomas delete" on special_diplomas;
alter table if exists special_diplomas enable row level security;

-- special_diploma_lectures
drop policy if exists "special_diploma_lectures select" on special_diploma_lectures;
drop policy if exists "special_diploma_lectures insert" on special_diploma_lectures;
drop policy if exists "special_diploma_lectures update" on special_diploma_lectures;
drop policy if exists "special_diploma_lectures delete" on special_diploma_lectures;
alter table if exists special_diploma_lectures enable row level security;

-- zad_alrakb_courses
drop policy if exists "zad_courses select" on zad_alrakb_courses;
drop policy if exists "zad_courses insert" on zad_alrakb_courses;
drop policy if exists "zad_courses update" on zad_alrakb_courses;
drop policy if exists "zad_courses delete" on zad_alrakb_courses;
alter table if exists zad_alrakb_courses enable row level security;

-- zad_alrakb_lectures
drop policy if exists "zad_lectures select" on zad_alrakb_lectures;
drop policy if exists "zad_lectures insert" on zad_alrakb_lectures;
drop policy if exists "zad_lectures update" on zad_alrakb_lectures;
drop policy if exists "zad_lectures delete" on zad_alrakb_lectures;
alter table if exists zad_alrakb_lectures enable row level security;

-- fateh_content
drop policy if exists "fateh select" on fateh_content;
drop policy if exists "fateh insert" on fateh_content;
drop policy if exists "fateh update" on fateh_content;
drop policy if exists "fateh delete" on fateh_content;
alter table if exists fateh_content enable row level security;

-- media_library
drop policy if exists "media select" on media_library;
drop policy if exists "media insert" on media_library;
drop policy if exists "media update" on media_library;
drop policy if exists "media delete" on media_library;
alter table if exists media_library enable row level security;

-- 2) DROP FUNCTION CASCADE to clear any leftover dependencies
drop function if exists is_admin() cascade;

-- 3) RECREATE policies INLINE (no recursion)

-- learning_tracks
create policy "tracks select" on learning_tracks
for select using ( auth.uid() is not null );
create policy "tracks i/u/d" on learning_tracks
for all using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- lecturers
create policy "lecturers select" on lecturers
for select using ( auth.uid() is not null );
create policy "lecturers insert" on lecturers
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "lecturers update" on lecturers
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "lecturers delete" on lecturers
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- ajdal_meetings
create policy "ajdal select" on ajdal_meetings
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "ajdal insert" on ajdal_meetings
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "ajdal update" on ajdal_meetings
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "ajdal delete" on ajdal_meetings
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- mortajez_articles
create policy "mortajez_articles select" on mortajez_articles
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "mortajez_articles insert" on mortajez_articles
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "mortajez_articles update" on mortajez_articles
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "mortajez_articles delete" on mortajez_articles
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- mortajez_transcripts
create policy "mortajez_transcripts select" on mortajez_transcripts
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "mortajez_transcripts insert" on mortajez_transcripts
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "mortajez_transcripts update" on mortajez_transcripts
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "mortajez_transcripts delete" on mortajez_transcripts
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- special_diplomas
create policy "special_diplomas select" on special_diplomas
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "special_diplomas insert" on special_diplomas
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "special_diplomas update" on special_diplomas
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "special_diplomas delete" on special_diplomas
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- special_diploma_lectures
create policy "special_diploma_lectures select" on special_diploma_lectures
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "special_diploma_lectures insert" on special_diploma_lectures
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "special_diploma_lectures update" on special_diploma_lectures
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "special_diploma_lectures delete" on special_diploma_lectures
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- zad_alrakb_courses
create policy "zad_courses select" on zad_alrakb_courses
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "zad_courses insert" on zad_alrakb_courses
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "zad_courses update" on zad_alrakb_courses
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "zad_courses delete" on zad_alrakb_courses
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- zad_alrakb_lectures
create policy "zad_lectures select" on zad_alrakb_lectures
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "zad_lectures insert" on zad_alrakb_lectures
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "zad_lectures update" on zad_alrakb_lectures
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "zad_lectures delete" on zad_alrakb_lectures
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- fateh_content
create policy "fateh select" on fateh_content
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "fateh insert" on fateh_content
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "fateh update" on fateh_content
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "fateh delete" on fateh_content
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- 4) Refresh cache
select pg_notify('pgrst','reload schema');

commit;


