// 부트캠프 모집 정보의 단일 출처.
// 기수가 바뀌면 이 파일만 고치면 홈·팝업·하단 바·상세페이지가 함께 바뀝니다.

export const BOOTCAMP_COHORT = {
  number: 10,
  label: '10기',
  capacity: 5,
  recruitmentStart: new Date('2026-11-29T00:00:00+09:00').getTime(),
  deadline: new Date('2026-12-11T23:59:59+09:00').getTime(),
  deadlineShort: '12/11(금) 마감',
  deadlineLabel: '12월 11일(금) 모집 마감',
  runLabel: '12월 12일(토)–27일(일) 운영',
  priceFrom: '29만원부터'
} as const;

export const isBootcampDeadlinePassed = (now: number = Date.now()) => now >= BOOTCAMP_COHORT.deadline;

export interface BootcampStatus {
  isClosed: boolean;
  isFull: boolean;
  isExpired: boolean;
  confirmed: number;
  remaining: number;
}

export function getBootcampStatus(params: { enabled: boolean; confirmedCount: number; now?: number }): BootcampStatus {
  const now = params.now ?? Date.now();
  const confirmed = Math.min(BOOTCAMP_COHORT.capacity, Math.max(0, params.confirmedCount || 0));
  const remaining = Math.max(0, BOOTCAMP_COHORT.capacity - confirmed);
  const isFull = remaining === 0;
  const isExpired = isBootcampDeadlinePassed(now);
  return { isClosed: !params.enabled || isExpired || isFull, isFull, isExpired, confirmed, remaining };
}

// 신청 인원이 0명일 때 "0/5명"처럼 비어 보이는 숫자를 쓰지 않고, 남은 자리만 말합니다.
export function seatsLabel(status: BootcampStatus): string {
  if (status.isFull) return '선착순 마감';
  if (status.confirmed === 0) return `선착순 ${BOOTCAMP_COHORT.capacity}명`;
  return `${status.remaining}자리 남음`;
}

// 기수 확정 인원. 로그인 여부와 관계없이 숫자만 받아옵니다(DB 함수 get_bootcamp_cohort_count).
export async function fetchCohortConfirmedCount(): Promise<number | null> {
  const { supabase } = await import('./supabase');
  const { data, error } = await supabase.rpc('get_bootcamp_cohort_count', { p_cohort: BOOTCAMP_COHORT.label });
  if (error || typeof data !== 'number') return null;
  return data;
}
