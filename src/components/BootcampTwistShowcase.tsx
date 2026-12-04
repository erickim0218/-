import React from 'react';
import { ArrowRight } from 'lucide-react';

// "읽히는 방식을 바꾼다"를 말로 설명하지 않고, 컨셉이 바뀐 실제 예시로 보여줍니다.
// 컨셉 하나가 지원 방향·자소서·이력서·면접을 관통한다는 점을 강조합니다. (출처: 기획자J 강의자료)

const PAIRS = [
  { strength: '꾸준함이 강점이라면', plain: '꾸준한 사람은 어딜 가나 잘한다', twisted: '베스트셀러보다 스테디셀러가 각광받는 시대' },
  { strength: '목표를 끝까지 해내는 사람이라면', plain: '목표를 반드시 수행하는 사람', twisted: '칼을 뽑으면, 반드시 적장의 목을 벤다' }
] as const;


const TWISTS = [
  { keyword: '목표의식', common: '실패는 성공의 어머니', twisted: '실패는 곧 실패, 성공에 대한 집념이 곧 성공의 어머니' },
  { keyword: '추진력', common: '급할수록 돌아가라', twisted: '급할수록 직진이다' },
  { keyword: '책임감', common: '실패는 모두의 책임', twisted: '실패를 나누는 순간 해결할 사람은 사라진다' },
  { keyword: '집요함', common: '뱁새가 황새 따라가면 가랑이 찢어진다', twisted: '뱁새가 황새 따라가면 최고의 뱁새에 도달한다' },
  { keyword: '적극성', common: '벼는 익을수록 고개를 숙인다', twisted: '고개를 세운 벼일수록 농부의 눈에 띈다' }
] as const;

const THROUGH = ['지원 방향', '자기소개서', '이력서', '1분 자기소개', '면접 답변'] as const;


export const BootcampTwistShowcase: React.FC = () => (
  <section id="twist" className="scroll-mt-28 bg-white px-4 py-16 text-zinc-950 sm:px-8 sm:py-24" aria-labelledby="twist-title">
    <div className="mx-auto max-w-6xl">
      <div className="mx-auto max-w-3xl text-center [word-break:keep-all]">
        <p className="text-sm font-black text-amber-700">리포지셔닝 · 컨셉 설계</p>
        <h2 id="twist-title" className="mt-4 text-3xl font-black leading-tight tracking-[-0.045em] sm:text-5xl">
          같은 강점도,<br />컨셉이 바뀌면 다르게 읽힙니다.
        </h2>
        <p className="mt-5 text-base leading-8 text-zinc-600 sm:text-lg">
          지원자 대부분이 성실함, 끈기, 책임감을 말합니다. 같은 단어로는 기억되지 않죠.
          <br />기획자J는 당신의 강점을 인사담당자가 한 번에 기억할 컨셉으로 다시 잡아드립니다.
        </p>
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        {PAIRS.map((pair) => (
          <article key={pair.twisted} className="rounded-2xl border border-zinc-200 p-5 sm:p-7">
            <p className="text-sm font-black text-zinc-500">{pair.strength}</p>
            <p className="mt-4 text-base font-bold text-zinc-400 line-through decoration-zinc-300">“{pair.plain}”</p>
            <div className="mt-3 flex items-start gap-3">
              <ArrowRight className="mt-1.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
              <p className="rounded-lg bg-[#FFD600] px-3 py-1.5 text-xl font-black leading-8 [word-break:keep-all] sm:text-2xl">“{pair.twisted}”</p>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-14 rounded-2xl bg-zinc-950 p-5 text-white sm:p-8">
        <p className="text-center text-sm font-black text-[#FFD600]">컨셉 하나가 처음부터 끝까지 관통합니다</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {THROUGH.map((item, index) => (
            <React.Fragment key={item}>
              {index > 0 && <ArrowRight className="h-4 w-4 text-zinc-600" aria-hidden="true" />}
              <span className="rounded-full border border-zinc-700 px-4 py-2 text-sm font-black">{item}</span>
            </React.Fragment>
          ))}
        </div>
        <p className="mx-auto mt-5 max-w-2xl text-center text-sm leading-7 text-zinc-400 [word-break:keep-all]">문장 몇 개를 다듬는 게 아닙니다. 어떤 사람으로 기억될지부터 정하고, 그 기준으로 지원 방향과 모든 서류, 면접까지 한 번에 점검합니다.</p>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200">
        <div className="hidden grid-cols-[8rem_1fr_1.4fr] gap-4 bg-zinc-50 px-6 py-3 text-xs font-black text-zinc-500 sm:grid">
          <span>강점</span><span>모두가 하는 말</span><span>리포지셔닝된 컨셉</span>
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
        <p className="text-center text-base font-bold leading-8 text-zinc-700 [word-break:keep-all]">
          스펙은 그대로입니다. 바뀐 건 나를 설명하는 컨셉입니다.{" "}<br className="hidden sm:block" />
          부트캠프 3주 동안, 당신의 경험으로 이 컨셉을 함께 잡고 지원 전체를 점검합니다.
        </p>
      </div>
    </div>
  </section>
);
