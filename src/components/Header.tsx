import React, { useState, useRef, useEffect, useId } from 'react';
import {
  Menu,
  X,
  Lock,
  Pen,
  Sparkles,
  CreditCard,
  Settings,
  LogOut,
  ShieldAlert,
  BookOpen,
  UserX
} from 'lucide-react';
import { MemberTier } from '../types';
import { supabase } from '../lib/supabase';

const WITHDRAW_CONFIRM_TEXT = '탈퇴합니다';

interface HeaderProps {
  currentTab: string;
  practicalSubTab?: 'resources' | 'persuasion' | 'interview';
  onTabChange: (tab: string, subTab?: 'resources' | 'persuasion' | 'interview') => void;
  currentTier: MemberTier;
  isAdmin?: boolean;
  userName?: string;
  onLogout?: () => void;
  siteFeatures?: Record<string, boolean>;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  practicalSubTab,
  currentTier,
  isAdmin = false,
  userName = '김에릭님',
  onLogout,
  siteFeatures
}) => {
  const [isPracticalHovered, setIsPracticalHovered] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawConfirmText, setWithdrawConfirmText] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawError, setWithdrawError] = useState('');

  const closeWithdrawModal = () => {
    if (isWithdrawing) return;
    setIsWithdrawModalOpen(false);
    setWithdrawConfirmText('');
    setWithdrawError('');
  };

  const handleWithdraw = async () => {
    if (withdrawConfirmText.trim() !== WITHDRAW_CONFIRM_TEXT || isWithdrawing) return;
    setIsWithdrawing(true);
    setWithdrawError('');
    try {
      const { error } = await supabase.rpc('delete_my_account');
      if (error) throw error;
      await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
      setIsWithdrawModalOpen(false);
      setWithdrawConfirmText('');
      onLogout?.();
      window.alert('회원탈퇴가 완료되었습니다. 그동안 이용해 주셔서 감사합니다.');
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      setWithdrawError(
        message.includes('관리자')
          ? '관리자 계정은 탈퇴할 수 없습니다.'
          : '탈퇴 처리 중 문제가 생겼습니다. 잠시 후 다시 시도하거나 고객센터로 문의해 주세요.'
      );
    } finally {
      setIsWithdrawing(false);
    }
  };

  // Tooltip states for disabled features (리포지셔닝 클래스, 리포지셔닝 실전활용)
  const [showClassTooltip, setShowClassTooltip] = useState(false);
  const [showPracticalTooltip, setShowPracticalTooltip] = useState(false);

  const classTooltipId = useId();
  const practicalTooltipId = useId();

  // Feature disabled flags
  const isClassDisabled = siteFeatures?.repositioning_class !== true;
  const isPracticalDisabled = siteFeatures?.practical_tools !== true;

  const profileMenuRef = useRef<HTMLDivElement>(null);

  const isLoggedIn = currentTier !== 'NON_MEMBER';
  const isPaidTier = currentTier === 'PRO' || currentTier === 'BOOTCAMP';

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopyInviteCode = () => {
    navigator.clipboard?.writeText('https://reposition.kr/join?ref=RP2026');
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  const getTierBadgeText = () => {
    if (isAdmin) return '관리자 (Admin)';
    if (currentTier === 'BOOTCAMP') return '부트캠프 수강생';
    if (currentTier === 'PRO') return 'REPOSITION PRO';
    if (currentTier === 'FREE') return '일반 회원';
    return '비회원';
  };

  const displayUserName = currentTier === 'PRO' && userName ? `${userName.replace(/님$/, '')} PRO` : (userName || '김에릭님');

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#09090B]/95 backdrop-blur-md border-b border-[#1F1F24] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            
            {/* Logo */}
            <button
              onClick={() => onTabChange('home')}
              className="flex items-center gap-2 group text-left focus:outline-none shrink-0 cursor-pointer"
            >
              <span className="text-[#FFD600] font-black italic text-2xl lg:text-3xl tracking-tighter select-none leading-none">
                J
              </span>
              <span className="font-extrabold text-sm lg:text-base tracking-tight text-white group-hover:text-[#FFD600] transition">
                REPOSITION
              </span>
            </button>

            {/* Desktop & Tablet Navigation Items */}
            <nav className="hidden min-[1000px]:flex items-center gap-1 xl:gap-2 whitespace-nowrap">
              
              {/* 1. 홈 */}
              <button
                onClick={() => onTabChange('home')}
                className={`px-3 py-2 rounded-xl text-xs xl:text-sm font-bold transition cursor-pointer ${
                  currentTab === 'home'
                    ? 'text-[#FFD600] bg-[#18181B] shadow-sm'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                홈
              </button>

              {/* 2. 리포지셔닝이란? */}
              <button
                onClick={() => onTabChange('repositioning')}
                className={`px-3 py-2 rounded-xl text-xs xl:text-sm font-bold transition cursor-pointer ${
                  currentTab === 'repositioning'
                    ? 'text-[#FFD600] bg-[#18181B] shadow-sm'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                리포지셔닝이란?
              </button>

              {/* 3. 리포지셔닝 클래스 (준비중 툴팁 지원) */}
              <div className="relative">
                {isClassDisabled ? (
                  <div
                    onMouseEnter={() => setShowClassTooltip(true)}
                    onMouseLeave={() => setShowClassTooltip(false)}
                    onFocus={() => setShowClassTooltip(true)}
                    onBlur={() => setShowClassTooltip(false)}
                    tabIndex={0}
                    role="region"
                    aria-label="리포지셔닝 클래스 오픈 준비 중"
                    aria-describedby={classTooltipId}
                    className="px-3 py-2 rounded-xl text-xs xl:text-sm font-bold text-zinc-500 bg-zinc-900/40 border border-zinc-800/40 flex items-center gap-1.5 cursor-not-allowed select-none opacity-60"
                  >
                    <span>리포지셔닝 클래스</span>
                  </div>
                ) : (
                  <button
                    onClick={() => onTabChange('classes')}
                    className={`px-3 py-2 rounded-xl text-xs xl:text-sm font-bold transition cursor-pointer ${
                      currentTab === 'classes'
                        ? 'text-[#FFD600] bg-[#18181B] shadow-sm'
                        : 'text-zinc-300 hover:text-white hover:bg-zinc-800/50'
                    }`}
                  >
                    리포지셔닝 클래스
                  </button>
                )}

                {isClassDisabled && showClassTooltip && (
                  <div
                    id={classTooltipId}
                    role="tooltip"
                    className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-zinc-900 border border-amber-500/30 text-amber-300 text-xs font-semibold rounded-lg shadow-xl whitespace-nowrap z-50 animate-fade-in pointer-events-none"
                  >
                    🚀 오픈 준비 중입니다. 곧 만나보세요!
                  </div>
                )}
              </div>

              {/* 4. 리포지셔닝 부트캠프 */}
              <button
                onClick={() => onTabChange('bootcamp')}
                className={`px-3.5 py-2 rounded-xl text-xs xl:text-sm font-bold transition cursor-pointer flex items-center gap-1.5 ${
                  currentTab === 'bootcamp'
                    ? 'text-[#FFD600] bg-[#18181B] shadow-sm'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                <span>리포지셔닝 부트캠프</span>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                </span>
              </button>

              {/* 4-2. 1:1 밀착 컨설팅 */}
              <button
                onClick={() => onTabChange('consulting')}
                className={`px-3 py-2 rounded-xl text-xs xl:text-sm font-bold transition cursor-pointer ${
                  currentTab === 'consulting'
                    ? 'text-[#FFD600] bg-[#18181B] shadow-sm'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                1:1 밀착 컨설팅
              </button>

              {/* 5. 리포지셔닝 실전활용 (준비중 툴팁 지원) */}
              <div 
                className="relative"
                onMouseEnter={() => {
                  setIsPracticalHovered(true);
                  if (isPracticalDisabled) setShowPracticalTooltip(true);
                }}
                onMouseLeave={() => {
                  setIsPracticalHovered(false);
                  setShowPracticalTooltip(false);
                }}
              >
                {isPracticalDisabled ? (
                  <div
                    onFocus={() => setShowPracticalTooltip(true)}
                    onBlur={() => setShowPracticalTooltip(false)}
                    tabIndex={0}
                    role="region"
                    aria-label="리포지셔닝 실전활용 오픈 준비 중"
                    aria-describedby={practicalTooltipId}
                    className="px-3 py-2 rounded-xl text-xs xl:text-sm font-bold text-zinc-500 bg-zinc-900/40 border border-zinc-800/40 flex items-center gap-1.5 cursor-not-allowed select-none opacity-60"
                  >
                    <span>실전활용(자료실)</span>
                  </div>
                ) : (
                  <button
                    onClick={() => onTabChange('practical')}
                    className={`px-3 py-2 rounded-xl text-xs xl:text-sm font-bold transition cursor-pointer flex items-center gap-1 ${
                      currentTab === 'practical'
                        ? 'text-[#FFD600] bg-[#18181B] shadow-sm'
                        : 'text-zinc-300 hover:text-white hover:bg-zinc-800/50'
                    }`}
                  >
                    <span>실전활용(자료실)</span>
                  </button>
                )}

                {/* Sub-dropdown for practical tools */}
                {!isPracticalDisabled && isPracticalHovered && (
                  <div className="absolute top-full left-0 mt-1 w-56 bg-[#121216] border border-zinc-800 rounded-2xl shadow-2xl py-2 z-50 animate-fade-in">
                    <button
                      onClick={() => onTabChange('practical', 'resources')}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:text-[#FFD600] hover:bg-zinc-800/60 transition flex items-center justify-between"
                    >
                      <span>자료 다운로드</span>
                    </button>
                    <button
                      onClick={() => onTabChange('practical', 'persuasion')}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:text-[#FFD600] hover:bg-zinc-800/60 transition flex items-center justify-between"
                    >
                      <span>Building Up Book</span>
                    </button>
                  </div>
                )}

                {isPracticalDisabled && showPracticalTooltip && (
                  <div
                    id={practicalTooltipId}
                    role="tooltip"
                    className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-zinc-900 border border-amber-500/30 text-amber-300 text-xs font-semibold rounded-lg shadow-xl whitespace-nowrap z-50 animate-fade-in pointer-events-none"
                  >
                    🚀 오픈 준비 중입니다. 곧 만나보세요!
                  </div>
                )}
              </div>

              {/* 6. PRO로 시작하기 Button (단일 유지) */}
              <button
                onClick={() => onTabChange('pro-payment')}
                className="px-4 py-2 rounded-xl text-xs xl:text-sm font-black transition cursor-pointer flex items-center gap-1.5 bg-[#141417] border border-[#FFD600]/40 hover:bg-[#1d1d23] shadow-md"
              >
                <Pen className="w-4 h-4 text-[#FFD600]" />
                <span><span className="text-[#FFD600]">프로</span><span className="text-white">로 시작하기</span></span>
              </button>

            </nav>

            {/* Right Action Area (User Name + Tier + Profile/Mobile Menu) */}
            <div className="flex items-center gap-3">
              {!isLoggedIn ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onTabChange('auth')}
                    className="px-3 sm:px-4 py-2 text-xs xl:text-sm font-bold text-zinc-300 hover:text-white transition cursor-pointer"
                  >
                    로그인
                  </button>
                  <button
                    onClick={() => onTabChange('signup')}
                    className="px-3 sm:px-4 py-2 bg-[#FFD600] hover:bg-[#ffe033] text-zinc-950 font-black text-xs xl:text-sm rounded-xl transition shadow cursor-pointer"
                  >
                    회원가입
                  </button>
                </div>
              ) : (
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-white tracking-tight">{displayUserName}</p>
                  <p className="text-[10px] text-emerald-400 font-medium flex items-center justify-end gap-1 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
                    {getTierBadgeText()}
                  </p>
                </div>
              )}

              {/* Profile Dropdown / Hamburger Menu Toggle */}
              <div className={`relative ${!isLoggedIn ? 'min-[1000px]:hidden' : ''}`} ref={profileMenuRef}>
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="p-2.5 rounded-xl bg-[#141417] border border-zinc-800 hover:border-zinc-700 text-[#FFD600] transition cursor-pointer flex items-center justify-center min-w-[44px] min-h-[44px]"
                  aria-label="메뉴 열기"
                >
                  <Menu className="w-5 h-5 text-[#FFD600]" />
                </button>

                {/* Profile & Navigation Dropdown Menu */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-[#121216] border border-zinc-800 rounded-2xl shadow-2xl py-2 z-50 animate-fade-in text-xs font-sans">
                    {isLoggedIn && (
                      <div className="px-4 py-3 border-b border-zinc-800 sm:hidden">
                        <p className="font-bold text-white text-sm">{displayUserName}</p>
                        <p className="text-[11px] text-emerald-400 font-semibold mt-0.5">
                          {getTierBadgeText()}
                        </p>
                      </div>
                    )}

                    {/* Mobile quick links inside dropdown */}
                    <div className={`py-1 min-[1000px]:hidden ${isLoggedIn ? 'border-b border-zinc-800/80 mb-1' : ''}`}>
                      <button
                        onClick={() => {
                          onTabChange('home');
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-zinc-300 hover:text-[#FFD600] hover:bg-zinc-800/60 transition font-bold"
                      >
                        홈
                      </button>
                      <button
                        onClick={() => {
                          onTabChange('repositioning');
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-zinc-300 hover:text-[#FFD600] hover:bg-zinc-800/60 transition font-bold"
                      >
                        리포지셔닝이란?
                      </button>
                      <button
                        onClick={() => {
                          onTabChange('classes');
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-zinc-300 hover:text-[#FFD600] hover:bg-zinc-800/60 transition font-bold"
                      >
                        리포지셔닝 클래스
                      </button>
                      <button
                        onClick={() => {
                          onTabChange('bootcamp');
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-zinc-300 hover:text-[#FFD600] hover:bg-zinc-800/60 transition font-bold"
                      >
                        리포지셔닝 부트캠프
                      </button>
                      <button
                        onClick={() => {
                          onTabChange('consulting');
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-zinc-300 hover:text-[#FFD600] hover:bg-zinc-800/60 transition font-bold"
                      >
                        1:1 밀착 리포지셔닝 컨설팅
                      </button>
                      <button
                        onClick={() => {
                          onTabChange('practical');
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-zinc-300 hover:text-[#FFD600] hover:bg-zinc-800/60 transition font-bold"
                      >
                        실전활용(자료실)
                      </button>
                    </div>

                    {isLoggedIn && (
                      <>
                        <div className="py-1">
                          <button
                            onClick={() => {
                              onTabChange('mylms');
                              setIsProfileMenuOpen(false);
                            }}
                            className="w-full text-left px-4 py-2.5 text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition flex items-center gap-2 cursor-pointer"
                          >
                            <BookOpen className="w-4 h-4 text-[#FFD600]" />
                            <span>내 콘텐츠</span>
                          </button>

                          <button
                            onClick={() => {
                              onTabChange('pro-payment');
                              setIsProfileMenuOpen(false);
                            }}
                            className="w-full text-left px-4 py-2.5 text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition flex items-center gap-2 cursor-pointer"
                          >
                            <CreditCard className="w-4 h-4 text-amber-400" />
                            <span>멤버십 관리 / 결제</span>
                          </button>

                          <button
                            onClick={() => {
                              setIsInviteModalOpen(true);
                              setIsProfileMenuOpen(false);
                            }}
                            className="w-full text-left px-4 py-2.5 text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition flex items-center gap-2 cursor-pointer"
                          >
                            <Sparkles className="w-4 h-4 text-emerald-400" />
                            <span>친구 초대 & 리워드</span>
                          </button>

                          <button
                            onClick={() => {
                              setIsSettingsModalOpen(true);
                              setIsProfileMenuOpen(false);
                            }}
                            className="w-full text-left px-4 py-2.5 text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition flex items-center gap-2 cursor-pointer"
                          >
                            <Settings className="w-4 h-4 text-zinc-400" />
                            <span>계정 설정</span>
                          </button>

                          {isAdmin && (
                            <button
                              onClick={() => {
                                onTabChange('admin');
                                setIsProfileMenuOpen(false);
                              }}
                              className="w-full text-left px-4 py-2.5 text-indigo-400 hover:text-indigo-300 hover:bg-zinc-800/60 transition flex items-center gap-2 cursor-pointer font-bold border-t border-zinc-800/80 mt-1 pt-2"
                            >
                              <ShieldAlert className="w-4 h-4 text-indigo-400" />
                              <span>관리자 대시보드</span>
                            </button>
                          )}
                        </div>

                        {onLogout && (
                          <div className="border-t border-zinc-800 pt-1 mt-1">
                            <button
                              onClick={() => {
                                onLogout();
                                setIsProfileMenuOpen(false);
                              }}
                              className="w-full text-left px-4 py-2.5 text-rose-400 hover:text-rose-300 hover:bg-zinc-800/60 transition flex items-center justify-between cursor-pointer font-bold"
                            >
                              <span>로그아웃</span>
                              <LogOut className="w-4 h-4" />
                            </button>
                            {!isAdmin && (
                              <button
                                onClick={() => {
                                  setIsWithdrawModalOpen(true);
                                  setIsProfileMenuOpen(false);
                                }}
                                className="w-full text-left px-4 py-2 text-xs text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/60 transition flex items-center justify-between cursor-pointer"
                              >
                                <span>회원탈퇴</span>
                                <UserX className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* 회원탈퇴 모달 */}
      {isWithdrawModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="withdraw-title"
          onClick={closeWithdrawModal}
        >
          <div
            className="bg-[#121216] border border-zinc-800 rounded-3xl p-6 max-w-md w-full space-y-4 animate-fade-in text-zinc-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div id="withdraw-title" className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <UserX className="w-4 h-4" />
                <span>회원탈퇴</span>
              </div>
              <button
                onClick={closeWithdrawModal}
                className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <p className="text-sm font-bold text-zinc-100">탈퇴하면 계정을 되돌릴 수 없습니다.</p>
              <ul className="p-3 bg-zinc-900 rounded-xl space-y-1.5 text-zinc-400 list-disc pl-7">
                <li>회원 정보, 멤버십·수강 권한, 자료 다운로드 기록이 모두 삭제됩니다.</li>
                <li>남은 멤버십 기간과 받은 자료는 더 이상 이용할 수 없습니다.</li>
                <li>결제·환불 기록은 전자상거래법에 따라 5년간 별도 보관 후 파기됩니다.</li>
                <li>환불이 필요하시면 탈퇴 전에 먼저 문의해 주세요.</li>
              </ul>
              <label className="block space-y-1.5">
                <span className="text-zinc-300">
                  계속하려면 <strong className="text-white">{WITHDRAW_CONFIRM_TEXT}</strong>를 입력해 주세요.
                </span>
                <input
                  type="text"
                  value={withdrawConfirmText}
                  onChange={(e) => setWithdrawConfirmText(e.target.value)}
                  placeholder={WITHDRAW_CONFIRM_TEXT}
                  disabled={isWithdrawing}
                  className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-rose-400"
                />
              </label>
              {withdrawError && <p className="text-rose-400" role="alert">{withdrawError}</p>}
            </div>

            <div className="flex gap-2">
              <button
                onClick={closeWithdrawModal}
                disabled={isWithdrawing}
                className="flex-1 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-bold text-zinc-200 transition cursor-pointer disabled:opacity-50"
              >
                취소
              </button>
              <button
                onClick={handleWithdraw}
                disabled={withdrawConfirmText.trim() !== WITHDRAW_CONFIRM_TEXT || isWithdrawing}
                className="flex-1 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-sm font-bold text-white transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isWithdrawing ? '처리 중…' : '회원탈퇴'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 친구 추천 모달 */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#121216] border border-zinc-800 rounded-3xl p-6 max-w-md w-full space-y-4 animate-fade-in text-zinc-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Sparkles className="w-4 h-4" />
                <span>친구 초대 & 수강료 리워드</span>
              </div>
              <button
                onClick={() => setIsInviteModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-xl font-black text-white">
              친구에게 추천하고 10,000P 받으세요!
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              친구가 추천 링크를 통해 회원가입 시, 친구에게는 <strong>특강 1회 무료 쿠폰</strong>이 지급되고 추천인에게는 <strong>10,000 리포지셔닝 포인트</strong>가 즉시 적립됩니다.
            </p>

            <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
              <span className="font-mono text-zinc-300 truncate">https://reposition.kr/join?ref=RP2026</span>
              <button
                onClick={handleCopyInviteCode}
                className="ml-2 px-3 py-1.5 bg-[#00c776] hover:bg-[#00b068] text-white font-bold rounded-lg text-xs shrink-0 cursor-pointer"
              >
                {copiedInvite ? '복사완료!' : '링크 복사'}
              </button>
            </div>

            <button
              onClick={() => setIsInviteModalOpen(false)}
              className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 font-bold text-xs rounded-xl cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {/* 계정 설정 모달 */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#121216] border border-zinc-800 rounded-3xl p-6 max-w-md w-full space-y-4 animate-fade-in text-zinc-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-zinc-300 font-bold text-sm">
                <Settings className="w-4 h-4 text-[#FFD600]" />
                <span>계정 및 알림 설정</span>
              </div>
              <button
                onClick={() => setIsSettingsModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-zinc-900 rounded-xl flex items-center justify-between">
                <div>
                  <p className="font-bold text-zinc-200">새 강의 및 부트캠프 알림</p>
                  <p className="text-[11px] text-zinc-500">신규 기수 모집 시 카카오 알림톡 전송</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-[#00c776]" />
              </div>

              <div className="p-3 bg-zinc-900 rounded-xl flex items-center justify-between">
                <div>
                  <p className="font-bold text-zinc-200">1:1 과제 첨삭 및 피드백 알림</p>
                  <p className="text-[11px] text-zinc-500">멘토 피드백 등록 시 이메일 알림</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-[#00c776]" />
              </div>

              <div className="p-3 bg-zinc-900 rounded-xl flex items-center justify-between">
                <div>
                  <p className="font-bold type-zinc-200">보안 2단계 인증</p>
                  <p className="text-[11px] text-zinc-500">기기 변경 시 SMS 인증번호 확인</p>
                </div>
                <input type="checkbox" className="w-4 h-4 rounded text-[#00c776]" />
              </div>
            </div>

            <button
              onClick={() => setIsSettingsModalOpen(false)}
              className="w-full py-3 bg-[#00c776] hover:bg-[#00b068] text-white font-black text-xs rounded-xl cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </>
  );
};
