import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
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
const DEADLINE = new Date('2026-12-04T23:59:59+09:00').getTime();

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
    currentTier === 'BOOTCAMP' ||
    Boolean(isAdmin) ||
    (currentTab === 'bootcamp' && isHeroVisible);
  if (shouldHide) return null;

  const displayCount = Math.min(CAPACITY, Math.max(0, confirmedCount));
  const remainingSpots = Math.max(0, CAPACITY - displayCount);
  const isClosed = !isBootcampEnabled || now >= DEADLINE || displayCount >= CAPACITY;

  const openBootcamp = () => {
    void trackAnalyticsEvent({ eventName: 'bootcamp_click', buttonLocation: 'bottom_fixed_inquiry', bootcampCohort: 9 });
    onTabChange('bootcamp');
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 min-h-[64px] border-t border-zinc-800 bg-[#121216]/95 px-3 pb-[max(0.45rem,env(safe-area-inset-bottom))] pt-2 text-white shadow-[0_-12px_35px_rgba(0,0,0,0.35)] backdrop-blur-md sm:px-4 sm:py-3">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="relative flex h-2 w-2 shrink-0">
            {!isClosed && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />}
            <span className={`relative inline-flex h-2 w-2 rounded-full ${isClosed ? 'bg-zinc-500' : 'bg-emerald-500'}`} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold text-zinc-300 sm:text-sm">
              {isClosed ? '현재 모집 마감' : <>실시간 모집 <strong className="text-[#FFD600]">{displayCount}/{CAPACITY}명</strong> · 잔여 {remainingSpots}자리</>}
            </p>
            <p className="truncate text-[10px] font-bold text-zinc-500 sm:text-xs">12.4(금) 모집 마감 · 12.5(토)–19(토) 운영</p>
          </div>
        </div>

        <button type="button" onClick={openBootcamp} className="flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#FFD600] px-4 text-xs font-black text-zinc-950 transition hover:bg-[#ffe033] sm:px-5 sm:text-sm">
          <Calendar className="hidden h-4 w-4 sm:block" aria-hidden="true" />
          <span>{isClosed ? '예약 문의' : '신청하기'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
