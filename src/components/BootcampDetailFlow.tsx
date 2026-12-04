import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import bootcampCoverDesktop from '../assets/images/bootcamp-story/bootcamp-cover-desktop-v2.webp';
import bootcampCoverMobile from '../assets/images/bootcamp-story/bootcamp-cover-mobile.webp';
import { BOOTCAMP_REVIEWS, BootcampReview } from '../data/bootcampReviews';
import { supabase } from '../lib/supabase';
import { fetchSiteFeatures } from '../lib/siteFeatures';
import { trackAnalyticsEvent, trackInquiryClickAndOpen } from '../lib/analytics';
import { BootcampReviewsShowcase } from './BootcampReviewsShowcase';
import { PublishedResultEvidenceGallery } from './PublishedResultEvidenceGallery';
import { BootcampCoreSections } from './BootcampCoreSections';
import { BootcampOfferSections } from './BootcampOfferSections';
import { BootcampTopProof } from './BootcampTopProof';
import { BOOTCAMP_COHORT, getBootcampStatus } from '../lib/bootcampCohort';

interface BootcampDetailFlowProps {
  onTabChange?: (tab: string, subTab?: 'resources' | 'persuasion' | 'interview') => void;
  onApplicationSubmitted?: () => void;
  reviews?: BootcampReview[];
  onAddReview?: (review: BootcampReview) => void;
}

type PlanName = '코어' | '프로' | '퍼스트클래스';

const RECRUITMENT_SCHEDULE = BOOTCAMP_COHORT.deadlineLabel;
const PROGRAM_SCHEDULE = BOOTCAMP_COHORT.runLabel;
const KAKAO_URL = 'https://open.kakao.com/o/sEgVEi0h';

export const BootcampDetailFlow: React.FC<BootcampDetailFlowProps> = ({ onApplicationSubmitted, reviews }) => {
  const [confirmedCount, setConfirmedCount] = useState(0);
  const [isBootcampEnabled, setIsBootcampEnabled] = useState(true);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanName>('프로');
  const [applicantName, setApplicantName] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [applicantTargetJob, setApplicantTargetJob] = useState('');
  const [applicantMotivation, setApplicantMotivation] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const checkFeatures = async () => {
    const features = await fetchSiteFeatures();
    if (features && typeof features.bootcamp === 'boolean') setIsBootcampEnabled(features.bootcamp);
  };

  const fetchStats = async () => {
    try {
      const { count, error } = await supabase.from('user_access').select('user_id', { count: 'exact', head: true }).eq('membership_tier', 'bootcamp').eq('bootcamp_cohort', BOOTCAMP_COHORT.label);
      if (!error && typeof count === 'number') setConfirmedCount(count);
    } catch {
      // 조회 실패 시 임의의 모집 숫자를 만들지 않는다.
    }
  };

  useEffect(() => {
    void fetchStats();
    void checkFeatures();
    const refresh = window.setInterval(() => { void fetchStats(); void checkFeatures(); }, 10000);
    const onVisible = () => { if (document.visibilityState === 'visible') { void fetchStats(); void checkFeatures(); } };
    const onStatsUpdate = () => void fetchStats();
    const onFeatureUpdate = () => void checkFeatures();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('bootcamp_stats_updated', onStatsUpdate);
    window.addEventListener('site_features_updated', onFeatureUpdate);
    return () => {
      window.clearInterval(refresh);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('bootcamp_stats_updated', onStatsUpdate);
      window.removeEventListener('site_features_updated', onFeatureUpdate);
    };
  }, []);

  const status = getBootcampStatus({ enabled: isBootcampEnabled, confirmedCount });
  const remainingSlots = status.remaining;
  const isClosed = status.isClosed;
  const reviewSource = reviews?.length ? reviews : BOOTCAMP_REVIEWS;

  const handleInquiryClick = (event: React.MouseEvent) => {
    event.preventDefault();
    trackInquiryClickAndOpen('bootcamp_detail_inquiry', 'https://open.kakao.com/o/sEgVEi0h');
  };
  const scrollToPricing = () => document.getElementById('pricing-plans')?.scrollIntoView({ behavior: 'smooth' });

  const handleOpenPlan = (plan: PlanName) => {
    if (isClosed) {
      trackInquiryClickAndOpen('bootcamp_detail_inquiry', 'https://open.kakao.com/o/sEgVEi0h');
      return;
    }
    setSelectedPlan(plan);
    setIsSubmitted(false);
    setIsApplyModalOpen(true);
    void trackAnalyticsEvent({ eventName: 'bootcamp_apply_start', buttonLocation: `pricing_${plan}`, bootcampCohort: BOOTCAMP_COHORT.number });
  };

  const handleSubmitApplication = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isClosed || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError('');
    let source: string | null = null;
    try { source = sessionStorage.getItem('reposition_bootcamp_popup_attribution'); } catch {}
    const { error } = await supabase.from('bootcamp_applications').insert({
      cohort: BOOTCAMP_COHORT.label,
      plan: selectedPlan,
      name: applicantName.trim(),
      phone: applicantPhone.trim(),
      target_job: applicantTargetJob.trim(),
      concern: applicantMotivation.trim(),
      source
    });
    setIsSubmitting(false);
    if (error) {
      console.warn('bootcamp application insert failed', error);
      setSubmitError('신청서를 저장하지 못했습니다. 잠시 후 다시 시도하시거나 카카오톡으로 신청해 주세요.');
      return;
    }
    setIsSubmitted(true);
    void trackAnalyticsEvent({ eventName: 'bootcamp_apply_complete', buttonLocation: `application_${selectedPlan}`, bootcampCohort: BOOTCAMP_COHORT.number });
    onApplicationSubmitted?.();
  };

  return (
    <div className="w-full overflow-x-clip bg-[#09090B] pb-20 font-sans text-zinc-100 selection:bg-[#FFD600] selection:text-zinc-950 sm:pb-0">
      <section id="bootcamp-hero" className="mx-auto max-w-7xl sm:px-4 sm:pt-5">
        <h1 className="sr-only">AI를 이기는 리포지셔닝 부트캠프</h1>
        <div className="overflow-hidden border-y border-zinc-800 bg-[#07101d] sm:rounded-[1.75rem] sm:border">
          <img
            src={bootcampCoverMobile}
            alt="산 정상에서 R 깃발을 든 인물과 AI를 이기는 리포지셔닝 부트캠프 메시지"
            className="h-auto w-full sm:hidden"
            fetchPriority="high"
          />
          <img
            src={bootcampCoverDesktop}
            alt="산 정상과 R 깃발, 리포지셔닝 부트캠프 핵심 메시지와 프로그램 혜택"
            className="hidden h-auto w-full sm:block"
            fetchPriority="high"
          />
          <div className="border-t border-zinc-800 px-4 py-4 sm:px-7 sm:py-6">
            <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center">
              <div className="sm:mr-auto">
                <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-black ${isClosed ? 'border-rose-500/30 bg-rose-500/10 text-rose-300' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'}`}>{isClosed ? '현재 모집 마감' : `현재 모집 중 · 잔여 ${remainingSlots}자리`}</span>
                <p className="mt-2 text-xs font-bold leading-5 text-zinc-400 sm:text-sm">{RECRUITMENT_SCHEDULE}<span className="mx-2 text-zinc-700">·</span>{PROGRAM_SCHEDULE}</p>
                <p className="mt-2 text-xs font-bold leading-5 text-zinc-300 sm:text-sm"><span className="text-[#FFD600]">★ 5.0</span> 후기 평점<span className="mx-2 text-zinc-700">·</span>누적 수강생 2,400+<span className="mx-2 text-zinc-700">·</span>{BOOTCAMP_COHORT.priceFrom}</p>
              </div>
              <button type="button" onClick={scrollToPricing} className="min-h-12 rounded-xl bg-[#FFD600] px-6 text-sm font-black text-zinc-950">{isClosed ? '프로그램과 수강료 보기' : '수강료 보고 신청하기'}</button>
              <a href="https://open.kakao.com/o/sEgVEi0h" target="_blank" rel="noopener noreferrer" onClick={handleInquiryClick} className="flex min-h-12 items-center justify-center rounded-xl border border-zinc-700 px-5 text-sm font-black text-white">카카오톡으로 먼저 물어보기</a>
            </div>
          </div>
        </div>
      </section>

      <nav className="border-y border-zinc-800 bg-[#0B0B0E] px-4 py-3 sm:sticky sm:top-16 sm:z-30 sm:bg-[#0B0B0E]/95 sm:backdrop-blur" aria-label="부트캠프 상세 바로가기">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 text-xs font-bold text-zinc-300 sm:flex sm:overflow-x-auto sm:text-sm sm:[scrollbar-width:none] sm:[&::-webkit-scrollbar]:hidden">
          {[
            ['대표 사례', '#top-proof'], ['왜 리포지셔닝인가', '#why-repositioning'], ['3주 과정', '#bootcamp-schedule'], ['수강료', '#pricing-plans'], ['합격 소식', '#actual-reviews'], ['FAQ', '#faq']
          ].map(([label, href]) => <a key={href} href={href} className="flex min-h-10 items-center justify-center rounded-xl border border-zinc-700 px-2 py-2 text-center leading-4 transition hover:border-[#FFD600] hover:text-white sm:shrink-0 sm:rounded-full sm:px-4">{label}</a>)}
        </div>
      </nav>

      <BootcampTopProof />
      <section className="border-b border-zinc-800 bg-[#0B0B0E] px-4 py-14 text-center sm:py-20">
        <h2 className="text-3xl font-black leading-tight tracking-[-0.04em] text-white [word-break:keep-all] sm:text-5xl">대체 무엇을 바꿨길래,<br />이런 결과가 나오는 걸까요?</h2>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-zinc-400">경험을 새로 만드는 것이 아니라, 이미 가진 경험을 기업에 전달하는 방식을 다시 설계하는 것.</p>
        <p className="mt-6 text-2xl font-black leading-9 text-[#FFD600]">스펙은 바꾸지 않습니다.<br />읽히는 방식을 바꿉니다.</p>
        <p className="mt-6 text-sm font-black tracking-[0.04em] text-white">지금부터 리포지셔닝의 전략을 소개합니다.</p>
      </section>
      <BootcampCoreSections />
      <BootcampOfferSections
        isClosed={isClosed}
        remainingSlots={remainingSlots}
        onInquiry={handleInquiryClick}
        onOpenPlan={handleOpenPlan}
        afterPricing={<><PublishedResultEvidenceGallery /><BootcampReviewsShowcase reviews={reviewSource} /></>}
      />

      {isApplyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 sm:items-center sm:p-4" onMouseDown={(event) => event.target === event.currentTarget && setIsApplyModalOpen(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="apply-title" className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 text-zinc-950 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-sm font-black text-amber-700">{selectedPlan} 플랜</p><h2 id="apply-title" className="mt-1 text-2xl font-black">부트캠프 신청</h2></div>
              <button type="button" onClick={() => setIsApplyModalOpen(false)} aria-label="신청 창 닫기" className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100"><X className="h-5 w-5" /></button>
            </div>
            {isSubmitted ? (
              <div className="py-12 text-center"><p className="text-2xl font-black">신청이 접수되었습니다.</p><p className="mt-3 text-sm leading-6 text-zinc-600">기획자J가 확인 후 남겨주신 연락처로 24시간 안에 안내드립니다.<br />바로 이야기 나누고 싶다면 카카오톡으로도 편하게 연락 주세요.</p><a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-12 items-center rounded-xl border border-zinc-300 px-6 text-sm font-black text-zinc-900">카카오톡으로 바로 문의하기</a><button type="button" onClick={() => setIsApplyModalOpen(false)} className="mt-7 min-h-12 rounded-xl bg-zinc-950 px-7 text-sm font-black text-white">확인</button></div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="mt-7 space-y-4">
                <label className="block text-sm font-black">이름<input required value={applicantName} onChange={(event) => setApplicantName(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-zinc-300 px-4 font-medium outline-none focus:border-amber-500" /></label>
                <label className="block text-sm font-black">연락처<input required inputMode="tel" value={applicantPhone} onChange={(event) => setApplicantPhone(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-zinc-300 px-4 font-medium outline-none focus:border-amber-500" /></label>
                <label className="block text-sm font-black">목표 직무<input required value={applicantTargetJob} onChange={(event) => setApplicantTargetJob(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-zinc-300 px-4 font-medium outline-none focus:border-amber-500" /></label>
                <label className="block text-sm font-black">현재 가장 큰 고민<textarea required rows={4} value={applicantMotivation} onChange={(event) => setApplicantMotivation(event.target.value)} className="mt-2 w-full rounded-xl border border-zinc-300 p-4 font-medium outline-none focus:border-amber-500" /></label>
                {submitError && (<p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm font-bold leading-6 text-rose-700">{submitError} <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className="underline">카카오톡으로 신청하기</a></p>)}
                <button type="submit" disabled={isSubmitting} className="min-h-14 w-full rounded-xl bg-[#FFD600] text-base font-black text-zinc-950 disabled:opacity-60">{isSubmitting ? '접수 중…' : `${selectedPlan} 플랜 신청하기`}</button>
                <p className="text-center text-xs leading-5 text-zinc-500">신청은 결제가 아닙니다. 확인 후 일정과 결제 방법을 안내드립니다.<br />1회차 컨설팅 후 방향이 맞지 않으면 24시간 이내 전액 환불을 요청할 수 있습니다.</p>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
