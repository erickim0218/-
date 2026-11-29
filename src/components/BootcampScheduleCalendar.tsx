import React from 'react';
import { ArrowDown, ArrowRight, CalendarDays, Check, Flag, MessageSquareText } from 'lucide-react';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const FIRST_DAY_OFFSET = 2;
const DAYS_IN_DECEMBER = 31;

const EVENTS: Record<number, { label: string; subtitle?: string; tone: 'deadline' | 'class' }> = {
  11: { label: '모집 마감', tone: 'deadline' },
  12: { label: '1주차', subtitle: '자기설득서', tone: 'class' },
  19: { label: '2주차', subtitle: '완벽통제면접', tone: 'class' },
  27: { label: '3주차', subtitle: '취업 STP·REAL NEEDS', tone: 'class' }
};

const CALENDAR_WEEKS = [
  {
    number: '01', range: '12월 12일–18일', title: '자기설득서 · 취업 및 자소서 리포지셔닝',
    steps: ['라이브 강의', '1:1 밀착 컨설팅 · 개별 일정 조율', '1차 과제 제출', '피드백 기반 자소서·이력서·포트폴리오 수정']
  },
  {
    number: '02', range: '12월 19일–26일', title: '완벽통제면접 · 면접 리포지셔닝',
    steps: ['라이브 강의', '1:1 밀착 컨설팅 · 개별 일정 조율', '2차 과제 제출', '피드백 기반 면접 답변·지원 서류 고도화']
  },
  {
    number: '03', range: '12월 27일', title: '취업 STP · REAL NEEDS · 완벽설득포트폴리오',
    steps: ['3주차 라이브 강의', '누적 피드백 종합 반영', '이력서·포트폴리오 설득 구조 완성', '실전 지원 전략 최종 고도화']
  }
];

const WEEKS = [
  {
    week: '1주차', date: '12월 12일(토)', title: '취업 경쟁력의 기반을 만들다', subject: '취업 및 자소서 리포지셔닝', lecture: '자기설득서 강의',
    details: ['나만의 경험과 핵심 경쟁력 분석', '자기소개서와 지원 논리 수정', '이력서·포트폴리오 개선 방향 설정'],
    goal: '기업이 나를 뽑아야 하는 이유를 발견하고, 나만의 설득 논리를 구축합니다.', keywords: '발견 · 설계'
  },
  {
    week: '2주차', date: '12월 19일(토)', title: '나만의 경쟁력을 강화하다', subject: '면접 리포지셔닝', lecture: '완벽통제면접 강의',
    details: ['면접 답변과 질문 대응 전략 설계', '1주차 자기소개서·지원 논리 고도화', '면접 답변·이력서·포트폴리오 지속 개선'],
    goal: '발견한 경쟁력을 서류와 면접에서 일관되게 증명할 수 있도록 발전시킵니다.', keywords: '강화 · 증명'
  },
  {
    week: '3주차', date: '12월 27일(일)', title: '실전 취업 경쟁력을 완성하다', subject: '취업 전략 및 지원 서류 리포지셔닝', lecture: '취업 STP · REAL NEEDS 이력서 · 완벽설득포트폴리오',
    details: ['3주간 누적된 컨설팅 피드백 종합 반영', '자기소개서·이력서·포트폴리오 최종 고도화', '면접까지 이어지는 실전 지원 전략 완성'],
    goal: '기업의 니즈에 맞춰 나만의 경쟁력을 전달하는 전략과 결과물을 완성합니다.', keywords: '고도화 · 완성'
  }
];

const OUTPUTS = [
  ['취업 전략', '방향 설계', '설득 전략 강화', '실전 전략 완성'],
  ['자기소개서', '핵심 논리 구축', '피드백 반영', '최종 고도화'],
  ['면접', '핵심 경쟁력 발견', '답변 전략 설계', '실전 대응력 강화'],
  ['이력서', '개선 방향 설정', '지속 개선', 'REAL NEEDS 적용'],
  ['포트폴리오', '개선 방향 설정', '지속 개선', '설득 구조 완성']
];

export const BootcampScheduleCalendar: React.FC = () => {
  const cells: Array<number | null> = [
    ...Array.from({ length: FIRST_DAY_OFFSET }, () => null),
    ...Array.from({ length: DAYS_IN_DECEMBER }, (_, index) => index + 1)
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="mt-10 space-y-8 sm:mt-12">
      <section className="relative overflow-hidden rounded-[1.75rem] bg-[#0d1420] px-5 py-8 text-white shadow-[0_24px_70px_rgba(15,23,42,0.16)] sm:px-8 sm:py-10 lg:px-10" aria-labelledby="growth-calendar-title">
        <div className="mx-auto max-w-3xl text-center [word-break:keep-all]">
          <p className="text-xs font-black tracking-[0.16em] text-[#FFD600]">3-WEEK GROWTH CALENDAR</p>
          <h3 id="growth-calendar-title" className="mt-3 text-2xl font-black leading-tight tracking-[-0.035em] sm:text-3xl">강의로 배우고, 1:1로 적용하며<br />매주 결과물을 고도화합니다.</h3>
          <p className="mt-4 text-sm font-medium leading-6 text-zinc-300 sm:text-base">각 주차의 결과물이 다음 주차의 출발점이 됩니다.</p>
        </div>

        <div className="relative mt-9 lg:mt-14">
          <div className="absolute left-[calc(1.25rem-1px)] top-5 h-[calc(100%-2.5rem)] w-0.5 bg-gradient-to-b from-[#FFD600]/40 via-[#FFD600]/70 to-[#FFD600] lg:left-[8%] lg:right-[8%] lg:top-1/2 lg:h-0.5 lg:w-auto lg:-translate-y-1/2" aria-hidden="true" />
          <div className="grid gap-6 lg:grid-cols-3 lg:gap-5">
            {WEEKS.map((item, index) => (
              <article key={item.week} className={`relative pl-14 lg:pl-0 ${index === 0 ? 'lg:translate-y-8' : index === 1 ? 'lg:translate-y-4' : ''}`}>
                <span className="absolute left-0 top-0 z-10 flex h-10 w-10 items-center justify-center rounded-full border-4 border-[#0d1420] bg-[#FFD600] text-sm font-black text-zinc-950 lg:left-1/2 lg:top-auto lg:bottom-[-1.9rem] lg:-translate-x-1/2">{index + 1}</span>
                <div className="h-full rounded-2xl border border-white/12 bg-white/[0.055] p-5 backdrop-blur-sm sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-black text-[#FFD600]">{item.week}</p><p className="text-xs font-bold text-zinc-400">{item.date}</p>
                  </div>
                  <h4 className="mt-3 text-xl font-black leading-7 [word-break:keep-all]">{item.title}</h4>
                  <p className="mt-2 text-sm font-bold leading-6 text-zinc-300">{item.subject}</p>

                  <div className="mt-5 space-y-3 border-y border-white/10 py-4 text-sm">
                    <div className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFD600] text-[10px] font-black text-zinc-950">01</span><div><p className="font-black">강의</p><p className="mt-0.5 leading-5 text-zinc-400">{item.lecture}</p></div></div>
                    <ArrowDown className="ml-2 h-3.5 w-3.5 text-[#FFD600] lg:hidden" aria-hidden="true" />
                    <div className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#FFD600]/50 text-[10px] font-black text-[#FFD600]">02</span><div><p className="font-black">1:1 밀착 컨설팅</p><p className="mt-0.5 leading-5 text-zinc-400">강의 후 개별 일정 조율 · 개인별 적용</p></div></div>
                    <ArrowDown className="ml-2 h-3.5 w-3.5 text-[#FFD600] lg:hidden" aria-hidden="true" />
                    <div className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#FFD600]/50 text-[10px] font-black text-[#FFD600]">03</span><div><p className="font-black">피드백 반영·고도화</p><p className="mt-0.5 leading-5 text-zinc-400">결과물 수정 후 다음 주차로 연결</p></div></div>
                  </div>

                  <ul className="mt-4 space-y-2 text-left text-xs font-semibold leading-5 text-zinc-300 sm:text-sm">
                    {item.details.map((detail) => <li key={detail} className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFD600]" aria-hidden="true" />{detail}</li>)}
                  </ul>
                  <p className="mt-5 text-sm font-bold leading-6 text-zinc-200">{item.goal}</p>
                  <p className="mt-4 inline-flex rounded-full border border-[#FFD600]/35 bg-[#FFD600]/10 px-3 py-1 text-xs font-black text-[#FFD600]">{item.keywords}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-12 flex items-center justify-center gap-3 text-center text-sm font-black text-[#FFD600] lg:mt-20">
          <span className="h-px w-10 bg-[#FFD600]/50" /><Flag className="h-5 w-5" aria-hidden="true" /><span>3주간 누적 성장</span><span className="h-px w-10 bg-[#FFD600]/50" />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white" aria-labelledby="growth-output-title">
        <div className="border-b border-zinc-200 px-5 py-5 sm:px-7">
          <p className="text-xs font-black tracking-[0.14em] text-amber-700">CUMULATIVE OUTPUT</p>
          <h3 id="growth-output-title" className="mt-2 text-xl font-black sm:text-2xl">매주 새로 시작하지 않습니다.<br className="sm:hidden" /> 이전 결과물 위에 쌓아갑니다.</h3>
        </div>
        <div className="divide-y divide-zinc-200">
          {OUTPUTS.map(([output, week1, week2, week3]) => (
            <div key={output} className="grid grid-cols-[1fr_auto] gap-3 px-5 py-4 sm:grid-cols-[0.85fr_1fr_auto_1fr_auto_1fr] sm:items-center sm:px-7">
              <p className="col-span-2 text-sm font-black text-zinc-950 sm:col-span-1">{output}</p>
              <p className="rounded-lg bg-zinc-100 px-3 py-2 text-xs font-bold text-zinc-600 sm:rounded-none sm:bg-transparent sm:px-0 sm:py-0 sm:text-sm">{week1}</p>
              <ArrowRight className="h-4 w-4 self-center text-zinc-300" aria-hidden="true" />
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 sm:rounded-none sm:bg-transparent sm:px-0 sm:py-0 sm:text-sm">{week2}</p>
              <ArrowRight className="h-4 w-4 self-center text-amber-400" aria-hidden="true" />
              <p className="col-span-2 rounded-lg bg-zinc-950 px-3 py-2 text-xs font-black text-white sm:col-span-1 sm:rounded-none sm:bg-transparent sm:px-0 sm:py-0 sm:text-sm sm:text-zinc-950">{week3}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="monthly-calendar" className="scroll-mt-24 mx-auto max-w-5xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_18px_55px_rgba(24,24,27,0.08)]" aria-labelledby="monthly-calendar-title">
        <div className="flex flex-col gap-3 border-b border-zinc-200 bg-zinc-950 px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFD600] text-zinc-950"><CalendarDays className="h-5 w-5" aria-hidden="true" /></span><div><p className="text-xs font-black tracking-[0.13em] text-[#FFD600]">MONTHLY SCHEDULE</p><h3 id="monthly-calendar-title" className="mt-1 text-xl font-black">2026년 12월 일정</h3></div></div>
          <div className="text-left text-xs font-bold leading-5 text-zinc-300 sm:text-right"><p>12월 11일(금) 모집 마감</p><p className="text-white">12월 12일(토)–27일(일) 운영</p></div>
        </div>
        <div className="grid grid-cols-7 bg-zinc-100 text-center text-[11px] font-black text-zinc-500 sm:text-xs">
          {WEEKDAYS.map((weekday, index) => <div key={weekday} className={`py-2.5 ${index === 0 ? 'text-rose-500' : index === 6 ? 'text-blue-600' : ''}`}>{weekday}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-px bg-zinc-200">
          {cells.map((day, index) => {
            const event = day ? EVENTS[day] : undefined;
            const inProgram = Boolean(day && day >= 12 && day <= 27);
            const weekdayIndex = index % 7;
            return <div key={`${day ?? 'empty'}-${index}`} className={`min-h-[76px] min-w-0 p-1.5 sm:min-h-[112px] sm:p-2.5 ${inProgram ? 'bg-amber-50' : 'bg-white'}`}>{day && <><span className={`block text-xs font-bold sm:text-sm ${weekdayIndex === 0 ? 'text-rose-500' : weekdayIndex === 6 ? 'text-blue-600' : 'text-zinc-500'}`}>{day}</span>{event && <div className={`mt-1.5 rounded-md px-1 py-1.5 text-center leading-tight ${event.tone === 'deadline' ? 'bg-rose-100 text-rose-700' : 'bg-[#FFD600] text-zinc-950'}`}><span className="block text-[9px] font-black sm:text-xs">{event.label}</span>{event.subtitle && <span className="mt-0.5 block break-keep text-[7px] font-bold leading-[1.25] sm:mt-1 sm:text-[10px]">{event.subtitle}</span>}</div>}</>}</div>;
          })}
        </div>
        <div className="grid gap-px border-t border-zinc-200 bg-zinc-200 lg:grid-cols-3">
          {CALENDAR_WEEKS.map((week) => (
            <article key={week.number} className="bg-zinc-50 p-4 text-left sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-black text-amber-700"><span className="mr-2 text-lg">{week.number}</span>{week.range}</p>
                <span className="rounded-full bg-zinc-950 px-2.5 py-1 text-[10px] font-black text-white">{week.number}주차</span>
              </div>
              <h4 className="mt-3 text-sm font-black leading-6 text-zinc-950 sm:text-base">{week.title}</h4>
              <ol className="mt-4 space-y-2 border-l-2 border-amber-300 pl-4 text-xs font-bold leading-5 text-zinc-600 sm:text-sm">
                {week.steps.map((step, stepIndex) => <li key={step}><span className="mr-2 text-amber-700">{stepIndex + 1}</span>{step}</li>)}
              </ol>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-[#FFD600] px-5 py-8 text-center text-zinc-950 sm:px-8 sm:py-10" aria-label="3주 성장 결과">
        <MessageSquareText className="mx-auto h-7 w-7" aria-hidden="true" />
        <h3 className="mt-4 text-2xl font-black tracking-[-0.035em] sm:text-3xl">3주 전과는 다른 당신의 취업 경쟁력.</h3>
        <p className="mx-auto mt-4 max-w-2xl text-sm font-bold leading-7 sm:text-base">나만의 취업 전략부터 자기소개서, 면접, 이력서, 포트폴리오까지.</p>
        <p className="mt-2 text-lg font-black sm:text-xl">기업이 당신을 선택할 이유를 만듭니다.</p>
      </section>
    </div>
  );
};
