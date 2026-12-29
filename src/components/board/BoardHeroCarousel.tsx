'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, LockOpen, Pause, Play } from 'lucide-react';
import {
  BOARD_HERO_H,
  BOARD_SLIDE_COUNT,
  BOARD_SLIDE_TITLES,
  BoardHeroStats,
  SlideBoardNetwork,
  SlideBoardStats,
  SlideBoardVault,
  SlideTopOccupations,
  SplitFocus,
  buildStatRows,
  formatCompactBaht,
  getBoardDotAnchors,
} from './BoardHeroSlides';

interface BoardHeroCarouselProps {
  stats: BoardHeroStats;
  onSelectOccupation: (name: string) => void;
  onSelectFeed: (kind: 'BOUNTY' | 'TAGGED' | 'PROJECT') => void;
  onOpenFullStats: () => void;
  onOpenEcosystem: () => void;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const EASE = 'cubic-bezier(0.32,0.72,0,1)';
const FOCUS_ORDER: SplitFocus[] = ['TOTAL', 'BOUNTY', 'TAGGED', 'PROJECT'];
const AUTO_INTERVAL_MS = 6000;

export function BoardHeroCarousel({
  stats,
  onSelectOccupation,
  onSelectFeed,
  onOpenFullStats,
  onOpenEcosystem,
}: BoardHeroCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [cardW, setCardW] = useState(392);
  const [focus, setFocus] = useState<SplitFocus>('TOTAL');
  const [vaultKeys, setVaultKeys] = useState<string[]>(['funder']);
  const [pulse, setPulse] = useState<{ n: number; kind: 'squish' | 'shake' }>({ n: 0, kind: 'squish' });
  const [autoPlay, setAutoPlay] = useState(true);
  const [isInteracting, setIsInteracting] = useState(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => setCardW(Math.max(260, el.clientWidth - 4));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const slide = Math.round(progress);

  // Smooth auto-advance (respects reduced motion & pauses on user interaction)
  useEffect(() => {
    if (!autoPlay || isInteracting) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      const el = trackRef.current;
      if (!el || !el.clientWidth) return;
      const currentIdx = Math.round(el.scrollLeft / el.clientWidth);
      const nextIdx = (currentIdx + 1) % BOARD_SLIDE_COUNT;
      el.scrollTo({ left: nextIdx * el.clientWidth, behavior: 'smooth' });
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [autoPlay, isInteracting]);

  const rows = useMemo(() => buildStatRows(stats), [stats]);
  const anchors = getBoardDotAnchors(cardW);
  const unlocked = vaultKeys.length >= 2;

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    setProgress(Math.min(BOARD_SLIDE_COUNT - 1, Math.max(0, el.scrollLeft / el.clientWidth)));
  };

  const goTo = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(BOARD_SLIDE_COUNT - 1, idx));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
  };

  const bump = (kind: 'squish' | 'shake' = 'squish') => setPulse((p) => ({ n: p.n + 1, kind }));

  const handleDotTap = (idx: number) => {
    if (idx === 0) {
      setFocus((f) => FOCUS_ORDER[(FOCUS_ORDER.indexOf(f) + 1) % FOCUS_ORDER.length]);
      bump();
    } else if (idx === 1) {
      bump();
      onOpenFullStats();
    } else if (idx === 2) {
      bump();
      onOpenEcosystem();
    } else {
      bump(unlocked ? 'squish' : 'shake');
    }
  };

  const toggleKey = (id: string) =>
    setVaultKeys((prev) => (prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]));

  /* ---- Living Red Dot physics: interpolates fluidly between slides ---- */
  const i0 = Math.floor(progress);
  const i1 = Math.min(BOARD_SLIDE_COUNT - 1, i0 + 1);
  const f = progress - i0;
  const a0 = anchors[i0];
  const a1 = anchors[i1];
  const stretch = Math.sin(Math.PI * f);
  const d = lerp(a0.d, a1.d, f);
  const dotW = d * (1 + 0.3 * stretch);
  const dotH = d * (1 - 0.1 * stretch);
  const dotX = 2 + lerp(a0.x, a1.x, f) - dotW / 2;
  const dotY = lerp(a0.y, a1.y, f) - dotH / 2;
  const labelOpacity = Math.max(0, 1 - Math.abs(progress - slide) * 4);
  const dotColor = slide === 3 && unlocked ? '#059669' : '#FF1A1A';
  const dotShadow =
    slide === 3 && unlocked
      ? '0 10px 24px -8px rgba(5,150,105,0.55)'
      : '0 10px 24px -8px rgba(255,26,26,0.55)';

  const focusRow = rows.find((r) => r.key === focus);
  const dotContent = (() => {
    if (slide === 0) {
      return focusRow ? (
        <>
          <span
            className="mb-1 h-1.5 w-1.5 rounded-full ring-1 ring-white"
            style={{ backgroundColor: focusRow.color }}
          />
          <span className="text-[19px] font-black tabular-nums tracking-tight">{focusRow.dotValue}</span>
          <span className="mt-1 text-[10px] font-semibold opacity-95">{focusRow.dotSub}</span>
        </>
      ) : (
        <>
          <span className="text-[15px] font-black tabular-nums tracking-tight">
            {formatCompactBaht(stats.totalPrizeTHB)}
          </span>
          <span className="mt-1 text-[10px] font-semibold opacity-90">{stats.totalBounties} งานในระบบ</span>
        </>
      );
    }
    if (slide === 2) {
      return (
        <>
          <span className="text-[15px] font-black tabular-nums tracking-tight">12+1</span>
          <span className="mt-0.5 text-[10px] font-semibold opacity-90">สายงาน</span>
        </>
      );
    }
    if (slide === 3) {
      return (
        <>
          {unlocked ? <LockOpen className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
          <span className="mt-1 text-[10px] font-extrabold tabular-nums">{vaultKeys.length}/3</span>
        </>
      );
    }
    return null;
  })();

  const pulseAnim =
    pulse.n === 0
      ? undefined
      : pulse.kind === 'shake'
      ? `boardDotShake 420ms ${EASE}`
      : `boardDotSquish 520ms ${EASE}`;

  return (
    <section
      className="space-y-2"
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onTouchStart={() => setIsInteracting(true)}
      onTouchEnd={() => setIsInteracting(false)}
    >
      <style>{`
        @keyframes boardDotPing { 0% { transform: scale(1); opacity: .2 } 70%, 100% { transform: scale(1.28); opacity: 0 } }
        @keyframes boardDotSquish { 0% { transform: scale(1,1) } 30% { transform: scale(1.16,.84) } 55% { transform: scale(.93,1.07) } 80% { transform: scale(1.02,.98) } 100% { transform: scale(1,1) } }
        @keyframes boardDotShake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-6px) } 40% { transform: translateX(6px) } 60% { transform: translateX(-3px) } 80% { transform: translateX(3px) } }
        @media (prefers-reduced-motion: reduce) { .board-dot-anim { animation: none !important } }
      `}</style>

      <div className="relative">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          <SlideBoardStats
            w={cardW}
            anchor={anchors[0]}
            rows={rows}
            focus={focus}
            onFocus={setFocus}
            onRowJump={onSelectFeed}
            onDotTap={() => handleDotTap(0)}
          />
          <SlideTopOccupations
            w={cardW}
            anchor={anchors[1]}
            stats={stats}
            onSelectOccupation={onSelectOccupation}
            onOpenFullStats={onOpenFullStats}
            onDotTap={() => handleDotTap(1)}
          />
          <SlideBoardNetwork
            w={cardW}
            anchor={anchors[2]}
            stats={stats}
            onSelectFeed={(kind) => onSelectFeed(kind)}
            onDotTap={() => handleDotTap(2)}
          />
          <SlideBoardVault
            w={cardW}
            anchor={anchors[3]}
            keys={vaultKeys}
            onToggleKey={toggleKey}
            onDotTap={() => handleDotTap(3)}
          />
        </div>

        {/* Living floating Nong Dot */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-10"
          style={{ left: dotX, top: dotY, width: dotW, height: dotH, maxHeight: BOARD_HERO_H }}
        >
          <span
            className="board-dot-anim absolute inset-0 rounded-full"
            style={{ backgroundColor: dotColor, animation: `boardDotPing 2.8s ${EASE} infinite` }}
          />
          <div
            key={pulse.n}
            className="board-dot-anim relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-full text-white"
            style={{
              backgroundColor: dotColor,
              boxShadow: dotShadow,
              transition: 'background-color 320ms ease, box-shadow 320ms ease',
              animation: pulseAnim,
            }}
          >
            <div className="flex flex-col items-center leading-none text-center" style={{ opacity: labelOpacity }}>
              {dotContent}
            </div>
          </div>
        </div>
      </div>

      {/* Swiss Hairline Ruler + Auto-Play Control + Full Stats Sheet Trigger */}
      <div className="flex items-center gap-2 px-0.5">
        <button
          type="button"
          onClick={() => goTo(slide - 1)}
          aria-label="สไลด์ก่อนหน้า"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-600 transition hover:border-[#FF1A1A] hover:text-[#FF1A1A] cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="relative mx-1.5 h-[28px] flex-1">
          <div className="absolute right-0 left-0 top-[8px] h-px bg-slate-900/15" />
          {BOARD_SLIDE_TITLES.map((title, i) => (
            <button
              key={title}
              type="button"
              onClick={() => goTo(i)}
              aria-label={title}
              className="absolute top-0 flex -translate-x-1/2 flex-col items-center px-2 cursor-pointer"
              style={{ left: `${(i / (BOARD_SLIDE_COUNT - 1)) * 100}%` }}
            >
              <span className={`h-[14px] w-px ${i === slide ? 'bg-[#FF1A1A]' : 'bg-slate-900/25'}`} />
              <span
                className={`mt-0.5 text-[10px] leading-none tabular-nums ${
                  i === slide ? 'font-extrabold text-[#FF1A1A]' : 'font-semibold text-slate-400'
                }`}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
            </button>
          ))}
          <span
            className="pointer-events-none absolute top-[3.5px] -ml-[4.5px] h-[9px] w-[9px] rounded-full bg-[#FF1A1A] shadow-[0_0_0_3px_rgba(255,26,26,0.16)]"
            style={{ left: `${(progress / (BOARD_SLIDE_COUNT - 1)) * 100}%` }}
          />
        </div>

        <button
          type="button"
          onClick={() => setAutoPlay((v) => !v)}
          aria-label={autoPlay ? 'หยุดเลื่อนสไลด์อัตโนมัติ' : 'เล่นสไลด์อัตโนมัติ'}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-500 transition hover:border-slate-900/30 hover:text-slate-900 cursor-pointer"
        >
          {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => goTo(slide + 1)}
          aria-label="สไลด์ถัดไป"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-600 transition hover:border-[#FF1A1A] hover:text-[#FF1A1A] cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Quiet link into full public stats sheet (Progressive Disclosure) */}
      <div className="flex items-center justify-between px-1 text-[11px]">
        <span className="truncate font-medium text-slate-500">
          {BOARD_SLIDE_TITLES[slide]}
        </span>
        <button
          type="button"
          onClick={onOpenFullStats}
          className="shrink-0 font-bold text-[#0284C7] hover:underline cursor-pointer"
        >
          ดูสถิติเต็ม ›
        </button>
      </div>
    </section>
  );
}
