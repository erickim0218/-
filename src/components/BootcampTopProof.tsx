import React from 'react';
import { ArrowDown, ArrowRight, Star } from 'lucide-react';
import { trackAnalyticsEvent } from '../lib/analytics';
import { BOOTCAMP_COHORT } from '../lib/bootcampCohort';

// 첫 화면 바로 아래에 두는 대표 사례 3개.
// 전체 합격 소식과 후기 24건은 수강료 아래에서 다시 보여줍니다.
const CASES = [
  {
    badge: '최종 합격',
    who: '정O우 님 · 인하우스 브랜드 기획 / 마케팅',
    headline: '15번 연속 서류 탈락에서 대기업·계열사 3곳 동시 최종 합격',
    before: '단순 아르바이트생',
    after: '매장 운영동선 개선자',
    quote: '스펙은 6개월 전과 완전히 동일했습니다. 달라진 것은 오직 자소서와 면접에서의 “포지셔닝” 단 하나였습니다.'
  },
  {
    badge: '관점 변화',
    who: '김O진 님 · IT 서비스 기획 지원',
    headline: '소재가 없던 게 아니라, 소재를 잘못 보고 있었다',
    before: '학과 학술제 준비',
    after: '참여자 이탈을 막은 동선 설계',
    quote: '스펙을 쌓는 게 아니라 관점을 바꾸는 게 먼저였습니다.'
  },
  {
    badge: '면접 변화',
    who: '이O아 님 · 대기업 계열사 브랜드 기획',
    headline: '압박 질문에도 끌려가지 않고 내 메시지를 지켰다',
    before: '질문에 얼버무리던 면접',
    after: '전공의 문제 정의 방식을 세일즈하는 면접',
    quote: '면접관님들이 고개를 끄덕이며 메모하시던 모습이 아직도 생생합니다.'
  }
] as const;

export const BootcampTopProof: React.FC = () => {
  const goToAllResults = () => {
    void trackAnalyticsEvent({ eventName: 'bootcamp_reviews_more_click', buttonLocation: 'top_proof', bootcampCohort: BOOTCAMP_COHORT.number });
    document.getElementById('actual-reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="top-proof" className="scroll-mt-28 border-b border-zinc-800 bg-[#09090B] px-4 py-12 sm:px-8 sm:py-20" aria-labelledby="top-proof-title">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center [word-break:keep-all]">
          <p className="inline-flex items-center gap-1.5 text-sm font-black text-[#FFD600]">
            <Star className="h-4 w-4 fill-[#FFD600]" aria-hidden="true" />후기 평점 5.0 · 공개 후기 24건
          </p>
          <h2 id="top-proof-title" className="mt-4 text-3xl font-black leading-tight tracking-[-0.045em] text-white sm:text-5xl">
            스펙은 그대로였습니다.<br />읽히는 방식만 바꿨습니다.
          </h2>
        </div>

        <div className="mt-9 grid gap-3 lg:grid-cols-3">
          {CASES.map((item) => (
            <article key={item.who} className="flex flex-col rounded-2xl border border-zinc-800 bg-[#121216] p-5 sm:p-6">
              <span className="self-start rounded-full bg-[#FFD600] px-3 py-1 text-xs font-black text-zinc-950">{item.badge}</span>
              <h3 className="mt-4 text-lg font-black leading-7 text-white [word-break:keep-all] sm:text-xl">{item.headline}</h3>
              <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-stretch gap-2 text-sm">
                <div className="rounded-xl border border-zinc-700 p-3"><p className="text-[11px] font-black text-zinc-500">BEFORE</p><p className="mt-1 font-bold leading-5 text-zinc-300">{item.before}</p></div>
                <ArrowRight className="h-4 w-4 self-center text-[#FFD600]" aria-hidden="true" />
                <div className="rounded-xl bg-[#FFD600] p-3 text-zinc-950"><p className="text-[11px] font-black">AFTER</p><p className="mt-1 font-black leading-5">{item.after}</p></div>
              </div>
              <p className="mt-4 flex-1 border-l-2 border-[#FFD600] pl-3 text-sm font-bold leading-6 text-zinc-300">“{item.quote}”</p>
              <p className="mt-4 text-xs font-bold text-zinc-500">{item.who}</p>
            </article>
          ))}
        </div>

        <div className="mt-6 text-center">
          <button type="button" onClick={goToAllResults} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-zinc-700 px-5 text-sm font-black text-zinc-200 transition hover:border-[#FFD600] hover:text-white">
            합격 소식 원본 전체 보기<ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
