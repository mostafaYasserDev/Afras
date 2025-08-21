-- =============================================================
-- Replace is_admin() usage with inline EXISTS to avoid recursion
-- Safe to run after 05-rls-and-permissions.sql
-- =============================================================

-- Drop helper if it exists (optional)
drop function if exists is_admin();

-- Helper inline predicate we will reuse in policies below:
-- (exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active))

-- ================ lecturers ========================
drop policy if exists "lecturers insert" on lecturers;
drop policy if exists "lecturers update" on lecturers;
drop policy if exists "lecturers delete" on lecturers;

create policy "lecturers insert" on lecturers
for insert
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

create policy "lecturers update" on lecturers
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

create policy "lecturers delete" on lecturers
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- ================ ajdal_meetings ===================
drop policy if exists "ajdal insert" on ajdal_meetings;
drop policy if exists "ajdal update" on ajdal_meetings;
drop policy if exists "ajdal delete" on ajdal_meetings;
drop policy if exists "ajdal select" on ajdal_meetings;

create policy "ajdal select" on ajdal_meetings
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

create policy "ajdal insert" on ajdal_meetings
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

create policy "ajdal update" on ajdal_meetings
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

create policy "ajdal delete" on ajdal_meetings
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- ================ mortajez_articles ===============
drop policy if exists "mortajez_articles select" on mortajez_articles;
drop policy if exists "mortajez_articles insert" on mortajez_articles;
drop policy if exists "mortajez_articles update" on mortajez_articles;
drop policy if exists "mortajez_articles delete" on mortajez_articles;

create policy "mortajez_articles select" on mortajez_articles
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "mortajez_articles insert" on mortajez_articles
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "mortajez_articles update" on mortajez_articles
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "mortajez_articles delete" on mortajez_articles
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- ================ mortajez_transcripts =============
drop policy if exists "mortajez_transcripts select" on mortajez_transcripts;
drop policy if exists "mortajez_transcripts insert" on mortajez_transcripts;
drop policy if exists "mortajez_transcripts update" on mortajez_transcripts;
drop policy if exists "mortajez_transcripts delete" on mortajez_transcripts;

create policy "mortajez_transcripts select" on mortajez_transcripts
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "mortajez_transcripts insert" on mortajez_transcripts
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "mortajez_transcripts update" on mortajez_transcripts
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "mortajez_transcripts delete" on mortajez_transcripts
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- ================ special_diplomas =================
drop policy if exists "special_diplomas select" on special_diplomas;
drop policy if exists "special_diplomas insert" on special_diplomas;
drop policy if exists "special_diplomas update" on special_diplomas;
drop policy if exists "special_diplomas delete" on special_diplomas;
create policy "special_diplomas select" on special_diplomas
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "special_diplomas insert" on special_diplomas
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "special_diplomas update" on special_diplomas
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "special_diplomas delete" on special_diplomas
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- ================ special_diploma_lectures =========
drop policy if exists "special_diploma_lectures select" on special_diploma_lectures;
drop policy if exists "special_diploma_lectures insert" on special_diploma_lectures;
drop policy if exists "special_diploma_lectures update" on special_diploma_lectures;
drop policy if exists "special_diploma_lectures delete" on special_diploma_lectures;
create policy "special_diploma_lectures select" on special_diploma_lectures
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "special_diploma_lectures insert" on special_diploma_lectures
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "special_diploma_lectures update" on special_diploma_lectures
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "special_diploma_lectures delete" on special_diploma_lectures
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- ================ zad_alrakb_courses ===============
drop policy if exists "zad_courses select" on zad_alrakb_courses;
drop policy if exists "zad_courses insert" on zad_alrakb_courses;
drop policy if exists "zad_courses update" on zad_alrakb_courses;
drop policy if exists "zad_courses delete" on zad_alrakb_courses;
create policy "zad_courses select" on zad_alrakb_courses
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "zad_courses insert" on zad_alrakb_courses
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "zad_courses update" on zad_alrakb_courses
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "zad_courses delete" on zad_alrakb_courses
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- ================ zad_alrakb_lectures ==============
drop policy if exists "zad_lectures select" on zad_alrakb_lectures;
drop policy if exists "zad_lectures insert" on zad_alrakb_lectures;
drop policy if exists "zad_lectures update" on zad_alrakb_lectures;
drop policy if exists "zad_lectures delete" on zad_alrakb_lectures;
create policy "zad_lectures select" on zad_alrakb_lectures
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "zad_lectures insert" on zad_alrakb_lectures
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "zad_lectures update" on zad_alrakb_lectures
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "zad_lectures delete" on zad_alrakb_lectures
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- ================ fateh_content ====================
drop policy if exists "fateh select" on fateh_content;
drop policy if exists "fateh insert" on fateh_content;
drop policy if exists "fateh update" on fateh_content;
drop policy if exists "fateh delete" on fateh_content;
create policy "fateh select" on fateh_content
for select using ( (is_published = true and auth.uid() is not null) or exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "fateh insert" on fateh_content
for insert with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "fateh update" on fateh_content
for update using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) )
with check ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );
create policy "fateh delete" on fateh_content
for delete using ( exists (select 1 from admin_users au where au.user_id = auth.uid() and au.is_active) );

-- Refresh cache
select pg_notify('pgrst','reload schema');


