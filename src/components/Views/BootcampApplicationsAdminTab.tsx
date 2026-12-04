import React, { useEffect, useMemo, useState } from 'react';
import { Phone, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Status = '접수' | '상담중' | '결제완료' | '취소';
const STATUSES: Status[] = ['접수', '상담중', '결제완료', '취소'];

interface Application {
  id: string;
  created_at: string;
  cohort: string;
  plan: string;
  name: string;
  phone: string;
  target_job: string;
  concern: string;
  source: string | null;
  status: Status;
  admin_note: string | null;
}

const STATUS_STYLE: Record<Status, string> = {
  접수: 'bg-[#FFD600] text-zinc-950',
  상담중: 'bg-sky-500/15 text-sky-300 border border-sky-500/30',
  결제완료: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
  취소: 'bg-zinc-800 text-zinc-500'
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export const BootcampApplicationsAdminTab: React.FC = () => {
  const [rows, setRows] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    setError('');
    const { data, error: loadError } = await supabase
      .from('bootcamp_applications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500);
    if (loadError) {
      setError('신청서를 불러오지 못했습니다. 관리자 계정으로 로그인했는지 확인해 주세요.');
    } else {
      setRows((data || []) as Application[]);
      setNotes(Object.fromEntries((data || []).map((row: Application) => [row.id, row.admin_note || ''])));
    }
    setLoading(false);
  };

  useEffect(() => { void load(); }, []);

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: rows.length };
    STATUSES.forEach((status) => { result[status] = rows.filter((row) => row.status === status).length; });
    return result;
  }, [rows]);

  const visible = filter === 'all' ? rows : rows.filter((row) => row.status === filter);

  const save = async (row: Application, patch: Partial<Pick<Application, 'status' | 'admin_note'>>) => {
    setSavingId(row.id);
    const { error: saveError } = await supabase.from('bootcamp_applications').update(patch).eq('id', row.id);
    setSavingId(null);
    if (saveError) {
      setError('저장하지 못했습니다. 잠시 후 다시 시도해 주세요.');
      return;
    }
    setRows((prev) => prev.map((item) => (item.id === row.id ? { ...item, ...patch } : item)));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-white">부트캠프 신청서</h2>
          <p className="mt-1 text-xs text-zinc-500">상세페이지 신청 폼으로 들어온 신청입니다. 상태와 메모는 관리자만 볼 수 있습니다.</p>
        </div>
        <button type="button" onClick={() => void load()} className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2 text-xs font-black text-zinc-200 hover:border-[#FFD600]">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />새로고침
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', ...STATUSES] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-full px-4 py-1.5 text-xs font-black ${filter === key ? 'bg-[#FFD600] text-zinc-950' : 'border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white'}`}
          >
            {key === 'all' ? '전체' : key} {counts[key] ?? 0}
          </button>
        ))}
      </div>

      {error && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-bold text-rose-300">{error}</p>}
      {!loading && visible.length === 0 && !error && (
        <p className="rounded-2xl border border-zinc-800 bg-[#121216] p-8 text-center text-sm text-zinc-500">아직 신청서가 없습니다.</p>
      )}

      <div className="space-y-3">
        {visible.map((row) => (
          <article key={row.id} className="rounded-2xl border border-zinc-800 bg-[#121216] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-black ${STATUS_STYLE[row.status]}`}>{row.status}</span>
                  <span className="text-xs font-bold text-zinc-500">{formatDate(row.created_at)} · {row.cohort} · {row.plan} 플랜</span>
                  {row.source && <span className="text-[11px] text-zinc-600">유입: {row.source}</span>}
                </div>
                <p className="mt-2 text-base font-black text-white">{row.name} <span className="ml-1 text-sm font-bold text-zinc-400">· {row.target_job}</span></p>
                <a href={`tel:${row.phone.replace(/[^0-9+]/g, '')}`} className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-[#FFD600]"><Phone className="h-3.5 w-3.5" />{row.phone}</a>
              </div>
              <select
                value={row.status}
                disabled={savingId === row.id}
                onChange={(event) => void save(row, { status: event.target.value as Status })}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-black text-white"
                aria-label={`${row.name} 신청 상태 변경`}
              >
                {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </div>
            <p className="mt-4 whitespace-pre-wrap rounded-xl bg-zinc-950 p-4 text-sm leading-6 text-zinc-300">{row.concern}</p>
            <div className="mt-3 flex gap-2">
              <input
                value={notes[row.id] ?? ''}
                onChange={(event) => setNotes((prev) => ({ ...prev, [row.id]: event.target.value }))}
                placeholder="관리자 메모 (예: 12/5 통화, 프로 플랜 안내)"
                className="min-h-10 flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs text-white outline-none focus:border-[#FFD600]"
              />
              <button
                type="button"
                disabled={savingId === row.id || (notes[row.id] ?? '') === (row.admin_note ?? '')}
                onClick={() => void save(row, { admin_note: (notes[row.id] ?? '').trim() || null })}
                className="rounded-xl bg-zinc-800 px-4 text-xs font-black text-zinc-200 disabled:opacity-40"
              >
                메모 저장
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
