import React from 'react';
import { ArrowRight } from 'lucide-react';

// "읽히는 방식을 바꾼다"를 말로 설명하지 않고, 강의자료의 실제 한 줄들로 보여줍니다.
// 출처: 기획자J 강의자료 제3장 '마음을 훔치는 소제목 작성 전략'과 합격 자소서 예시.

const PAIRS = [
  { strength: '꾸준함이 강점이라면', plain: '꾸준한 사람은 어딜 가나 잘한다', twisted: '베스트셀러보다 스테디셀러가 각광받는 시대' },
  { strength: '목표를 끝까지 해내는 사람이라면', plain: '목표를 반드시 수행하는 사람', twisted: '칼을 뽑으면, 반드시 적장의 목을 벤다' }
] as const;

const STEPS = [
  { step: 'STEP 1', title: '키워드', body: '핵심 역량 하나를 고릅니다. 집념, 추진력, 책임감, 집요함, 실행력, 끈기.' },
  { step: 'STEP 2', title: '통념 찾기', body: '그 역량과 반대 결의 속담·격언을 찾습니다. 맞는 말이지만 모두가 아는 “익숙한 말”이어야 합니다.' },
  { step: 'STEP 3', title: '비틀기', body: '통념을 뒤집거나 다시 정의해, 내가 증명할 역량이 진리처럼 읽히게 만듭니다. 고정관념을 비트는 순간 몰입도가 올라갑니다.' }
] as const;

const TWISTS = [
  { keyword: '목표의식', common: '실패는 성공의 어머니', twisted: '실패는 곧 실패, 성공에 대한 집념이 곧 성공의 어머니' },
  { keyword: '추진력', common: '급할수록 돌아가라', twisted: '급할수록 직진이다' },
  { keyword: '책임감', common: '실패는 모두의 책임', twisted: '실패를 나누는 순간 해결할 사람은 사라진다' },
  { keyword: '집요함', common: '뱁새가 황새 따라가면 가랑이 찢어진다', twisted: '뱁새가 황새 따라가면 최고의 뱁새에 도달한다' },
  { keyword: '적극성', common: '벼는 익을수록 고개를 숙인다', twisted: '고개를 세운 벼일수록 농부의 눈에 띈다' }
] as const;

const ACCEPTED = [
  { company: '현대자동차 합격 자소서', line: '칼을 뽑았으면 반드시 적장의 목을 벤다' },
  { company: '제일기획 합격 자소서', line: '제일기획의 Connect+를 선도하는 기획자' },
  { company: '에코마케팅 합격 자소서', line: '김철웅 대표 초청 강연: 에코마케팅의 혁신적인 비즈니스모델' }
] as const;

export const BootcampTwistShowcase: React.FC = () => (
  <section id="twist" className="scroll-mt-28 bg-white px-4 py-16 text-zinc-950 sm:px-8 sm:py-24" aria-labelledby="twist-title">
    <div className="mx-auto max-w-6xl">
      <div className="mx-auto max-w-3xl text-center [word-break:keep-all]">
        <p className="text-sm font-black text-amber-700">자기설득서 · 마음을 훔치는 소제목</p>
        <h2 id="twist-title" className="mt-4 text-3xl font-black leading-tight tracking-[-0.045em] sm:text-5xl">
          같은 강점도,<br />이렇게 다르게 읽힙니다.
        </h2>
        <p className="mt-5 text-base leading-8 text-zinc-600 sm:text-lg">
          인사담당자는 하루에도 수많은 자소서를 읽습니다. 본문보다 먼저 읽히는 한 줄, 소제목은 비빔밥의 참기름 같은 존재입니다.
          <br />강력한 한 줄이 어쩌면 백 마디 문장보다 낫습니다.
        </p>
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        {PAIRS.map((pair) => (
          <article key={pair.twisted} className="rounded-2xl border border-zinc-200 p-5 sm:p-7">
            <p className="text-sm font-black text-zinc-500">{pair.strength}</p>
            <p className="mt-4 text-base font-bold text-zinc-400 line-through decoration-zinc-300">[{pair.plain}]</p>
            <div className="mt-3 flex items-start gap-3">
              <ArrowRight className="mt-1.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
              <p className="rounded-lg bg-[#FFD600] px-3 py-1.5 text-xl font-black leading-8 [word-break:keep-all] sm:text-2xl">[{pair.twisted}]</p>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-14 grid gap-3 md:grid-cols-3">
        {STEPS.map((item) => (
          <div key={item.step} className={`rounded-2xl p-5 sm:p-6 ${item.step === 'STEP 3' ? 'bg-zinc-950 text-white' : 'bg-zinc-100'}`}>
            <p className={`text-xs font-black ${item.step === 'STEP 3' ? 'text-[#FFD600]' : 'text-amber-700'}`}>{item.step}</p>
            <p className="mt-2 text-xl font-black">{item.title}</p>
            <p className={`mt-3 text-sm leading-6 ${item.step === 'STEP 3' ? 'text-zinc-300' : 'text-zinc-600'}`}>{item.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200">
        <div className="hidden grid-cols-[8rem_1fr_1.4fr] gap-4 bg-zinc-50 px-6 py-3 text-xs font-black text-zinc-500 sm:grid">
          <span>키워드</span><span>모두가 아는 통념</span><span>비튼 한 줄</span>
        </div>
        {TWISTS.map((item) => (
          <div key={item.keyword} className="grid gap-1 border-t border-zinc-200 px-5 py-4 sm:grid-cols-[8rem_1fr_1.4fr] sm:items-center sm:gap-4 sm:px-6 first:border-t-0 sm:first:border-t">
            <span className="text-xs font-black text-amber-700 sm:text-sm">{item.keyword}</span>
            <span className="text-sm text-zinc-400 line-through decoration-zinc-300">“{item.common}”</span>
            <span className="text-base font-black leading-7 [word-break:keep-all]">“{item.twisted}”</span>
          </div>
        ))}
      </div>

      <div className="mt-14">
        <p className="text-center text-sm font-black text-amber-700">실제 합격 자소서의 소제목</p>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {ACCEPTED.map((item) => (
            <div key={item.company} className="rounded-2xl bg-zinc-950 p-5 text-white sm:p-6">
              <p className="text-xs font-black text-[#FFD600]">{item.company}</p>
              <p className="mt-3 text-lg font-black leading-7 [word-break:keep-all]">[{item.line}]</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-base font-bold leading-8 text-zinc-700 [word-break:keep-all]">
          스펙은 그대로입니다. 바뀐 건 경험을 꺼내는 첫 한 줄입니다.{" "}<br className="hidden sm:block" />
          부트캠프 1주차, 이 한 줄을 당신의 경험으로 직접 만듭니다.
        </p>
      </div>
    </div>
  </section>
);
