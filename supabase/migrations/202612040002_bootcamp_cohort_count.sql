-- 기수별 확정 인원 수만 공개합니다. 회원 정보 자체는 노출하지 않습니다.
-- (로그인하지 않은 방문자는 user_access를 읽을 수 없어 잔여 자리가 항상 정원으로 보이던 문제)

create or replace function public.get_bootcamp_cohort_count(p_cohort text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.user_access ua
  where ua.membership_tier = 'bootcamp'
    and ua.bootcamp_cohort = p_cohort;
$$;

revoke all on function public.get_bootcamp_cohort_count(text) from public;
grant execute on function public.get_bootcamp_cohort_count(text) to anon, authenticated;
