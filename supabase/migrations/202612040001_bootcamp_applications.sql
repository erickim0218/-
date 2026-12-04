-- 부트캠프 신청서를 실제로 저장합니다.
-- 이전에는 신청 폼이 브라우저 상태에만 남고 어디에도 저장되지 않았습니다.

create table if not exists public.bootcamp_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  cohort text not null check (char_length(cohort) between 1 and 20),
  plan text not null check (plan in ('코어', '프로', '퍼스트클래스')),
  name text not null check (char_length(name) between 1 and 60),
  phone text not null check (char_length(phone) between 8 and 30),
  target_job text not null check (char_length(target_job) between 1 and 120),
  concern text not null check (char_length(concern) between 1 and 2000),
  source text check (source is null or char_length(source) <= 120),
  user_id uuid default auth.uid(),
  status text not null default '접수' check (status in ('접수', '상담중', '결제완료', '취소')),
  admin_note text
);

create index if not exists bootcamp_applications_created_at_idx
  on public.bootcamp_applications (created_at desc);

alter table public.bootcamp_applications enable row level security;

revoke all on public.bootcamp_applications from anon, authenticated;
grant insert (cohort, plan, name, phone, target_job, concern, source) on public.bootcamp_applications to anon, authenticated;
grant select, update (status, admin_note) on public.bootcamp_applications to authenticated;

drop policy if exists "bootcamp applications public insert" on public.bootcamp_applications;
create policy "bootcamp applications public insert"
  on public.bootcamp_applications
  for insert
  to anon, authenticated
  with check (status = '접수' and admin_note is null and (user_id is null or user_id = auth.uid()));

drop policy if exists "bootcamp applications admin read" on public.bootcamp_applications;
create policy "bootcamp applications admin read"
  on public.bootcamp_applications
  for select
  to authenticated
  using (public.is_reposition_admin());

drop policy if exists "bootcamp applications admin update" on public.bootcamp_applications;
create policy "bootcamp applications admin update"
  on public.bootcamp_applications
  for update
  to authenticated
  using (public.is_reposition_admin())
  with check (public.is_reposition_admin());
