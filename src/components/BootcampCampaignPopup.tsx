import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock3, X } from 'lucide-react';
import { trackAnalyticsEvent } from '../lib/analytics';
import { supabase } from '../lib/supabase';
import { MemberTier } from '../types';
import { BOOTCAMP_COHORT, getBootcampStatus, seatsLabel } from '../lib/bootcampCohort';
import bootcampKnightKeyVisual from '../assets/images/bootcamp_knight_keyvisual.webp';

interface BootcampCampaignPopupProps {
  currentTab: string;
  currentTier: MemberTier;
  enabled: boolean;
  onTabChange: (tab: string) => void;
}

const HIDE_UNTIL_KEY = 'reposition_bootcamp_popup_hide_until';
const VARIANT_INDEX_KEY = 'reposition_bootcamp_popup_variant_index';
const SIX_HOURS = 6 * 60 * 60 * 1000;
const BOOTCAMP_RECRUITMENT_START = BOOTCAMP_COHORT.recruitmentStart;
const BOOTCAMP_DEADLINE = BOOTCAMP_COHORT.deadline;
const BOOTCAMP_CAPACITY = BOOTCAMP_COHORT.capacity;
const SESSION_SHOWN_KEY = 'reposition_bootcamp_popup_shown_session';
const DWELL_MS = 25_000;

function getRemainingTime(now: number) {
  const difference = Math.max(0, BOOTCAMP_DEADLINE - now);
  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60)
  };
}

const variants = [
  {
    id: 'bootcamp_popup_1',
    badge: 'AI를 이기는 리포지셔닝 부트캠프',
    title: <>모두가 AI로 쓴다면,<br /><span className="text-[#B38F00]">무엇으로 선택받을까요?</span></>,
    body: <>당신의 경험에서 당신만의 판단과 성과를 찾아,<br />기업이 선택할 이유로 설계합니다.</>,
    cta: '부트캠프 자세히 보기'
  },
  {
    id: 'bootcamp_popup_2',
    badge: 'AI를 이기는 리포지셔닝 부트캠프',
    title: <>그럴듯한 문장보다<br /><span className="text-[#B38F00]">나를 뽑아야 할 이유</span></>,
    body: <>서류에서는 주장하고 면접에서는 증명할 수 있도록,<br />3주 동안 당신만의 전략을 완성합니다.</>,
    cta: '3주 과정 확인하기'
  },
  {
    id: 'bootcamp_popup_3',
    badge: 'AI를 이기는 리포지셔닝 부트캠프',
    title: <>스펙은 바꾸지 않습니다.<br /><span className="text-[#B38F00]">읽히는 방식을 바꿉니다.</span></>,
    body: <>이미 가진 경험을 브랜드와 스토리로 만들고,<br />기업의 REAL NEEDS에 맞는 전략으로 연결합니다.</>,
    cta: '리포지셔닝 시작하기'
  },
  {
    id: 'bootcamp_popup_4',
    badge: 'AI를 이기는 리포지셔닝 부트캠프',
    title: <>AI는 도구입니다.<br /><span className="text-[#B38F00]">전략은 당신에게서 나옵니다.</span></>,
    metric: '쓰레드 팔로워 1만 · 부트캠프 만족도 98.6%',
    body: <>혼자서는 보이지 않던 강점을 찾고,<br />서류와 면접에서 통하는 전략으로 바꿉니다.</>,
    cta: '부트캠프 후기 및 상세내용 확인하기'
  },
  {
    id: 'bootcamp_popup_5',
    badge: 'AI를 이기는 리포지셔닝 부트캠프',
    title: <>기업이 당신을 선택할 이유를 만듭니다.</>,
    body: <>스펙을 다시 읽고, 나만 말할 수 있는 스토리와 직접 증명할 전략을 완성합니다.</>,
    cta: '부트캠프 자세히 보기',
    image: bootcampKnightKeyVisual,
    imageAlt: 'AI를 이기는 리포지셔닝 부트캠프 안내 포스터'
  }
] as const;

export const BootcampCampaignPopup: React.FC<BootcampCampaignPopupProps> = ({
  currentTab,
  currentTier,
  enabled,
  onTabChange
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [variantIndex, setVariantIndex] = useState(0);
  const [confirmedCount, setConfirmedCount] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [viewerIsBootcampMember, setViewerIsBootcampMember] = useState<boolean | null>(null);
  const isEligiblePage = ['home', 'repositioning', 'classes', 'consulting', 'practical'].includes(currentTab);
  const variant = variants[variantIndex];
  const timeLeft = getRemainingTime(now);
  const displayCount = Math.min(BOOTCAMP_CAPACITY, Math.max(0, confirmedCount));
  const remainingSlots = Math.max(0, BOOTCAMP_CAPACITY - displayCount);
  const isExpired = now >= BOOTCAMP_DEADLINE;
  const isFull = displayCount >= BOOTCAMP_CAPACITY;
  const isClosed = isExpired || isFull;
  const seatStatus = getBootcampStatus({ enabled: true, confirmedCount, now });
  const isRecruitmentPeriod = now >= BOOTCAMP_RECRUITMENT_START && now < BOOTCAMP_DEADLINE;
  const canShowCampaign = isRecruitmentPeriod && !isFull && viewerIsBootcampMember === false;
  const countdownText = isExpired
    ? '모집 마감'
    : isFull
      ? '선착순 마감'
      : `D-${timeLeft.days} ${String(timeLeft.hours).padStart(2, '0')}:${String(timeLeft.minutes).padStart(2, '0')}:${String(timeLeft.seconds).padStart(2, '0')}`;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;

    const checkBootcampMembership = async () => {
      if (currentTier === 'BOOTCAMP') {
        if (active) setViewerIsBootcampMember(true);
        return;
      }

      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          if (active) setViewerIsBootcampMember(false);
          return;
        }

        const { data, error } = await supabase
          .from('user_access')
          .select('membership_tier')
          .eq('user_id', user.id)
          .maybeSingle();

        if (active) {
          setViewerIsBootcampMember(
            !error && String(data?.membership_tier || '').toLowerCase() === 'bootcamp'
          );
        }
      } catch {
        if (active) setViewerIsBootcampMember(false);
      }
    };

    setViewerIsBootcampMember(null);
    void checkBootcampMembership();

    return () => {
      active = false;
    };
  }, [currentTier]);

  useEffect(() => {
    if (!enabled || !isEligiblePage || !isRecruitmentPeriod || viewerIsBootcampMember !== false) return;

    const fetchConfirmedCount = async () => {
      try {
        const { count, error } = await supabase
          .from('user_access')
          .select('user_id', { count: 'exact', head: true })
          .eq('membership_tier', 'bootcamp')
          .eq('bootcamp_cohort', BOOTCAMP_COHORT.label);

        if (!error && count !== null && count !== undefined) {
          setConfirmedCount(count);
        }
      } catch {
        // Keep the last successfully loaded count.
      }
    };

    void fetchConfirmedCount();
    const statsTimer = window.setInterval(fetchConfirmedCount, 10_000);
    const refreshStats = () => void fetchConfirmedCount();
    window.addEventListener('focus', refreshStats);
    window.addEventListener('bootcamp_stats_updated', refreshStats);

    return () => {
      window.clearInterval(statsTimer);
      window.removeEventListener('focus', refreshStats);
      window.removeEventListener('bootcamp_stats_updated', refreshStats);
    };
  }, [currentTab, enabled, isEligiblePage, isRecruitmentPeriod, viewerIsBootcampMember]);

  useEffect(() => {
    setIsOpen(false);

    if (!enabled || !isEligiblePage || !canShowCampaign) {
      return;
    }

    try {
      const hideUntil = Number(localStorage.getItem(HIDE_UNTIL_KEY) || 0);
      if (hideUntil > Date.now()) return;

      const lastIndex = Number(localStorage.getItem(VARIANT_INDEX_KEY) || -1);
      const nextIndex = Number.isFinite(lastIndex) ? (lastIndex + 1) % variants.length : 0;
      setVariantIndex(nextIndex);
      localStorage.setItem(VARIANT_INDEX_KEY, String(nextIndex));

    } catch {}

    // 첫 화면을 가리지 않습니다. 페이지를 어느 정도 읽었거나(스크롤 1.5화면)
    // 25초 머문 뒤, 한 세션에 한 번만 띄웁니다.
    try {
      if (sessionStorage.getItem(SESSION_SHOWN_KEY)) return;
    } catch {}
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      try { sessionStorage.setItem(SESSION_SHOWN_KEY, '1'); } catch {}
      setIsOpen(true);
    };
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 1.5) open();
    };
    const timer = window.setTimeout(open, DWELL_MS);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [currentTab, enabled, isEligiblePage, canShowCampaign]);

  useEffect(() => {
    if (!isOpen) return;
    void trackAnalyticsEvent({
      eventName: 'bootcamp_popup_view',
      buttonLocation: variant.id,
      bootcampCohort: BOOTCAMP_COHORT.number
    });

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, variant.id]);

  const closePopup = () => {
    setIsOpen(false);
    void trackAnalyticsEvent({
      eventName: 'bootcamp_popup_close',
      buttonLocation: variant.id,
      bootcampCohort: BOOTCAMP_COHORT.number
    });
  };

  const hideForSixHours = () => {
    try {
      localStorage.setItem(HIDE_UNTIL_KEY, String(Date.now() + SIX_HOURS));
    } catch {}
    setIsOpen(false);
    void trackAnalyticsEvent({
      eventName: 'bootcamp_popup_snooze',
      buttonLocation: variant.id,
      bootcampCohort: BOOTCAMP_COHORT.number
    });
  };

  const openBootcamp = () => {
    try {
      sessionStorage.setItem('reposition_bootcamp_popup_attribution', variant.id);
    } catch {}
    setIsOpen(false);
    void Promise.all([
      trackAnalyticsEvent({ eventName: 'bootcamp_popup_click', buttonLocation: variant.id, bootcampCohort: BOOTCAMP_COHORT.number }),
      trackAnalyticsEvent({ eventName: 'bootcamp_click', buttonLocation: variant.id, bootcampCohort: BOOTCAMP_COHORT.number })
    ]);
    onTabChange('bootcamp');
  };

  if (!isOpen || !enabled || !isEligiblePage || !canShowCampaign) return null;

  if ('image' in variant && 'imageAlt' in variant) {
    return (
      <div
        className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 px-3 py-16 backdrop-blur-[2px] sm:px-8 sm:py-20"
        role="dialog"
        aria-modal="true"
        aria-label="AI를 이기는 리포지셔닝 부트캠프 포스터 광고"
      >
        <div className="relative w-full max-w-[1080px]">
          <button
            type="button"
            onClick={closePopup}
            className="absolute -top-12 right-0 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-zinc-700 shadow-lg transition hover:bg-white hover:text-black"
            aria-label="팝업 닫기"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={openBootcamp}
            className="block w-full overflow-hidden bg-[#101923] text-left shadow-[0_30px_100px_rgba(0,0,0,0.62)] ring-1 ring-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600]"
            aria-label="AI를 이기는 리포지셔닝 부트캠프 자세히 보기"
          >
            <img
              src={variant.image}
              alt={variant.imageAlt}
              className="block h-auto max-h-[calc(100dvh-9rem)] w-full object-contain"
              loading="eager"
              decoding="async"
            />
          </button>

          <button
            type="button"
            onClick={hideForSixHours}
            className="absolute -bottom-10 right-0 inline-flex items-center gap-1.5 text-xs font-bold text-white/75 transition hover:text-white"
          >
            <Clock3 className="h-3.5 w-3.5" />
            6시간 동안 보지 않기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/35 px-3 pb-3 pt-20 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="AI를 이기는 리포지셔닝 부트캠프 안내">
      <div className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-[560px] overflow-y-auto rounded-2xl border border-black/10 bg-white shadow-[0_30px_100px_rgba(0,0,0,0.48)] ring-1 ring-white/70">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#FFD600]/20 blur-3xl" />
        <button
          type="button"
          onClick={closePopup}
          className="absolute right-4 top-4 z-20 rounded-full border border-black/10 bg-zinc-100 p-2 text-zinc-600 transition hover:border-black/25 hover:bg-zinc-200 hover:text-black"
          aria-label="팝업 닫기"
        >
          <X className="h-5 w-5" />
        </button>

        <button type="button" onClick={openBootcamp} className="relative block w-full px-6 pb-5 pt-7 text-left sm:px-9 sm:pb-7 sm:pt-9">
          <div className="flex items-start justify-between gap-4 pr-11">
            <span className="inline-flex shrink-0 rounded-full border border-[#E5BD00]/35 bg-[#FFD600]/20 px-3 py-1.5 text-[11px] font-black text-[#7A6500]">
              {variant.badge}
            </span>
            <div className="hidden text-right sm:block">
              <p className="text-[9px] font-bold text-zinc-500">12월 11일 금요일 모집 마감</p>
              <p className="mt-0.5 font-mono text-xs font-black text-black">{countdownText}</p>
              <p className="mt-0.5 text-[9px] font-bold text-zinc-500">
                {seatsLabel(seatStatus)} · {BOOTCAMP_COHORT.deadlineShort}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 border-b border-black/10 pb-3 text-[10px] font-bold sm:hidden">
            <span className="font-mono font-black text-black">{countdownText}</span>
            <span className="text-zinc-500">{seatsLabel(seatStatus)} · {BOOTCAMP_COHORT.deadlineShort}</span>
          </div>
          <h2 className="mt-5 pr-5 text-[28px] font-black leading-[1.2] tracking-[-0.04em] text-[#111114] sm:text-[38px]">
            {variant.title}
          </h2>
          {'metric' in variant ? (
            <p className="mt-5 inline-flex rounded-xl border border-black/10 bg-zinc-100 px-4 py-2.5 text-sm font-black text-[#111114]">
              {variant.metric}
            </p>
          ) : null}
          <p className="mt-5 text-sm font-medium leading-6 text-zinc-600 sm:text-[15px] sm:leading-7">
            {variant.body}
          </p>
          <div className="mt-6 border-y border-black/10 py-4">
            <p className="text-[10px] font-black tracking-[0.12em] text-zinc-400">3주 후, 이렇게 달라집니다</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {['지원 방향 확정', '경험을 강점으로', '서류·면접 완성'].map((benefit) => (
                <span key={benefit} className="flex min-h-12 items-center justify-center rounded-lg bg-zinc-100 px-2 text-center text-[11px] font-black leading-4 text-zinc-800 sm:text-xs">
                  {benefit}
                </span>
              ))}
            </div>
          </div>
          <span className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FFD600] px-5 py-4 text-sm font-black text-black transition hover:bg-yellow-300">
            {isClosed ? '부트캠프 모집 마감' : variant.cta}
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>

        <div className="relative flex items-center justify-center border-t border-black/10 bg-zinc-50 px-5 py-3.5 sm:px-7">
          <button type="button" onClick={hideForSixHours} className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 transition hover:text-black">
            <Clock3 className="h-3.5 w-3.5" />
            6시간 동안 보지 않기
          </button>
        </div>
      </div>
    </div>
  );
};
