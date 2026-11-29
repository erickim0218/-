import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar, MessageCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { fetchSiteFeatures } from '../lib/siteFeatures';
import { trackAnalyticsEvent } from '../lib/analytics';
import { MemberTier } from '../types';

interface BootcampBottomBarProps {
  currentTab: string;
  currentTier: MemberTier;
  isAdmin?: boolean;
  onTabChange: (tab: string, subTab?: 'resources' | 'persuasion' | 'interview') => void;
}

const CAPACITY = 5;
const DEADLINE = new Date('2026-12-11T23:59:59+09:00').getTime();
const KAKAO_CONSULTING_URL = 'https://open.kakao.com/o/sEgVEi0h';

export const BootcampBottomBar: React.FC<BootcampBottomBarProps> = ({
  currentTab,
  currentTier,
  isAdmin = false,
  onTabChange
}) => {
  const [confirmedCount, setConfirmedCount] = useState(0);
  const [isBootcampEnabled, setIsBootcampEnabled] = useState(true);
  const [isHeroVisible, setIsHeroVisible] = useState(currentTab === 'bootcamp');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (currentTab !== 'home' && currentTab !== 'bootcamp') return;

    const refresh = async () => {
      try {
        const [{ count, error }, features] = await Promise.all([
          supabase.from('user_access').select('user_id', { count: 'exact', head: true }).eq('membership_tier', 'bootcamp').eq('bootcamp_cohort', '9기'),
          fetchSiteFeatures()
        ]);
        if (!error && typeof count === 'number') setConfirmedCount(count);
        if (features && typeof features.bootcamp === 'boolean') setIsBootcampEnabled(features.bootcamp);
      } catch {
        // 마지막으로 확인된 모집 현황을 유지합니다.
      }
    };

    void refresh();
    const timer = window.setInterval(() => { setNow(Date.now()); void refresh(); }, 10000);
    const handleRefresh = () => void refresh();
    window.addEventListener('bootcamp_stats_updated', handleRefresh);
    window.addEventListener('site_features_updated', handleRefresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('bootcamp_stats_updated', handleRefresh);
      window.removeEventListener('site_features_updated', handleRefresh);
    };
  }, [currentTab]);

  useEffect(() => {
    if (currentTab !== 'bootcamp') {
      setIsHeroVisible(false);
      return;
    }
    const hero = document.getElementById('bootcamp-hero');
    if (!hero) {
      setIsHeroVisible(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setIsHeroVisible(entry.isIntersecting), { threshold: 0.12 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [currentTab]);

  const excludedTabs = ['login', 'signup', 'auth', 'mylms', 'admin', 'pro-payment', 'consulting', 'terms', 'privacy', 'policy'];
  const shouldHide =
    (currentTab !== 'home' && currentTab !== 'bootcamp') ||
    excludedTabs.includes(currentTab) ||
    (!isAdmin && currentTier === 'BOOTCAMP') ||
    (currentTab === 'bootcamp' && isHeroVisible);
  if (shouldHide) return null;

  const displayCount = Math.min(CAPACITY, Math.max(0, confirmedCount));
  const remainingSpots = Math.max(0, CAPACITY - displayCount);
  const isClosed = !isBootcampEnabled || now >= DEADLINE || displayCount >= CAPACITY;

  const trackConsultingClick = () => {
    void trackAnalyticsEvent({ eventName: 'inquiry_click', buttonLocation: 'bottom_fixed_inquiry', bootcampCohort: 9 });
  };

  const openSchedule = () => {
    const scrollToSchedule = () => document.getElementById('monthly-calendar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (currentTab === 'bootcamp') {
      scrollToSchedule();
      return;
    }
    onTabChange('bootcamp');
    window.setTimeout(scrollToSchedule, 250);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800 bg-[#121216]/95 px-3 pb-[calc(0.7rem+env(safe-area-inset-bottom))] pt-2.5 text-white shadow-[0_-12px_35px_rgba(0,0,0,0.35)] backdrop-blur-md sm:px-4 sm:py-3">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <span className="hidden shrink-0 rounded-lg bg-[#FFD600] px-2.5 py-1 text-xs font-black text-zinc-950 sm:inline-flex">BOOTCAMP</span>
          <span className="relative flex h-2 w-2 shrink-0">
            {!isClosed && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />}
            <span className={`relative inline-flex h-2 w-2 rounded-full ${isClosed ? 'bg-zinc-500' : 'bg-emerald-500'}`} />
          </span>
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2 sm:block">
            <p className="truncate text-[11px] font-bold text-zinc-300 sm:text-sm">
              {isClosed ? '현재 모집 마감' : <>실시간 모집 <strong className="text-[#FFD600]">{displayCount}/{CAPACITY}명</strong> · 잔여 {remainingSpots}자리</>}
            </p>
            <p className="shrink-0 text-[10px] font-bold text-zinc-500 sm:mt-0.5 sm:text-xs">12.11 마감 · 12.12–27 운영</p>
          </div>
        </div>

        <div className="grid grid-cols-[0.82fr_1.18fr] gap-2 sm:flex sm:shrink-0">
          <button type="button" onClick={openSchedule} className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-zinc-800 px-3 text-[11px] font-black text-zinc-200 transition hover:bg-zinc-700 sm:min-h-11 sm:px-4 sm:text-xs">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" /><span>일정 달력</span>
          </button>
          <a href={KAKAO_CONSULTING_URL} target="_blank" rel="noopener noreferrer" onClick={trackConsultingClick} className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-[#FFD600] px-3 text-[11px] font-black text-zinc-950 transition hover:bg-[#ffe033] sm:min-h-11 sm:px-5 sm:text-sm" aria-label="카카오톡으로 부트캠프 상담하기 (새 창 열림)">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /><span>카카오톡 상담하기</span><ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};
