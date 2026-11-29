import React from 'react';
import { CalendarDays } from 'lucide-react';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const FIRST_DAY_OFFSET = 2;
const DAYS_IN_DECEMBER = 31;

const EVENTS: Record<number, { label: string; tone: 'deadline' | 'class' }> = {
  4: { label: '모집 마감', tone: 'deadline' },
  5: { label: '1주차', tone: 'class' },
  12: { label: '2주차', tone: 'class' },
  19: { label: '3주차', tone: 'class' }
};

export const BootcampScheduleCalendar: React.FC = () => {
  const cells: Array<number | null> = [
    ...Array.from({ length: FIRST_DAY_OFFSET }, () => null),
    ...Array.from({ length: DAYS_IN_DECEMBER }, (_, index) => index + 1)
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="mx-auto mt-9 max-w-4xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_18px_55px_rgba(24,24,27,0.08)]">
      <div className="flex flex-col gap-3 border-b border-zinc-200 bg-zinc-950 px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFD600] text-zinc-950">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-black tracking-[0.13em] text-[#FFD600]">2026 REPOSITIONING BOOTCAMP</p>
            <h3 className="mt-1 text-xl font-black">12월 부트캠프 일정</h3>
          </div>
        </div>
        <div className="text-left text-xs font-bold leading-5 text-zinc-300 sm:text-right">
          <p>12월 4일(금) 모집 마감</p>
          <p className="text-white">12월 5일(토)–19일(토) 운영</p>
        </div>
      </div>

      <div className="grid grid-cols-7 bg-zinc-100 text-center text-[11px] font-black text-zinc-500 sm:text-xs">
        {WEEKDAYS.map((weekday, index) => (
          <div key={weekday} className={`py-2.5 ${index === 0 ? 'text-rose-500' : index === 6 ? 'text-blue-600' : ''}`}>{weekday}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-px bg-zinc-200">
        {cells.map((day, index) => {
          const event = day ? EVENTS[day] : undefined;
          const inProgram = Boolean(day && day >= 5 && day <= 19);
          const weekdayIndex = index % 7;
          return (
            <div key={`${day ?? 'empty'}-${index}`} className={`min-h-[68px] min-w-0 p-1.5 sm:min-h-[86px] sm:p-2.5 ${inProgram ? 'bg-amber-50' : 'bg-white'}`}>
              {day && (
                <>
                  <span className={`block text-xs font-bold ${weekdayIndex === 0 ? 'text-rose-500' : weekdayIndex === 6 ? 'text-blue-600' : 'text-zinc-500'}`}>{day}</span>
                  {event && (
                    <span className={`mt-1.5 block rounded-md px-1 py-1.5 text-center text-[9px] font-black leading-tight sm:text-[11px] ${event.tone === 'deadline' ? 'bg-rose-100 text-rose-700' : 'bg-[#FFD600] text-zinc-950'}`}>
                      {event.label}
                    </span>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="grid gap-2 border-t border-zinc-200 bg-zinc-50 p-4 text-xs font-bold text-zinc-700 sm:grid-cols-3 sm:p-5 sm:text-sm">
        <p><span className="mr-2 text-amber-700">01</span>12월 5일 · 자기설득서</p>
        <p><span className="mr-2 text-amber-700">02</span>12월 12일 · 완벽통제면접</p>
        <p><span className="mr-2 text-amber-700">03</span>12월 19일 · 취업·이직 전략</p>
      </div>
    </div>
  );
};
