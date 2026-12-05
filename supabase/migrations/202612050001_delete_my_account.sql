-- 회원탈퇴: 로그인한 본인 계정을 삭제한다.
-- 결제·매출 기록(전자상거래법상 5년 보관)과 결제완료 신청서는 계정 연결만 끊고 남긴다.
-- 그 외 계정에 딸린 정보(프로필, 멤버십, 자료 다운로드 기록 등)는 auth.users 삭제 시 함께 지워진다.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception '로그인이 필요합니다.' using errcode = '28000';
  end if;

  if exists (select 1 from public.user_access where user_id = uid and app_role = 'admin') then
    raise exception '관리자 계정은 탈퇴할 수 없습니다.' using errcode = '42501';
  end if;

  -- 법정 보관 대상: 계정 연결만 해제
  update public.revenue_transactions set member_user_id = null where member_user_id = uid;
  update public.bootcamp_applications set user_id = null where user_id = uid and status = '결제완료';

  -- 보관 의무 없는 신청서는 파기
  delete from public.bootcamp_applications where user_id = uid;

  -- 발송 기록은 계정 연결만 해제
  update public.email_campaign_recipients set user_id = null where user_id = uid;

  -- 계정 삭제 (profiles, user_access, 자료 다운로드·수령 기록, 세션 등은 cascade)
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
