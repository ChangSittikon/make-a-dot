'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, LockOpen } from 'lucide-react';
import { AudienceMode, ThreeStreamMetrics } from './types';
import {
  HERO_CARD_H,
  RingFocus,
  SLIDE_COUNT,
  SLIDE_TITLES,
  SlideFuture,
  SlideNetwork,
  SlideProof,
  SlideSplit,
  SlideVault,
  computeSplit,
  getDotAnchors,
} from './PitchHeroSlides';

interface PitchHeroCarouselProps {
  audience: AudienceMode;
  metrics: ThreeStreamMetrics;
  onOpenDetail: (detailId: string) => void;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const EASE = 'cubic-bezier(0.32,0.72,0,1)';
const FOCUS_ORDER: RingFocus[] = ['TOTAL', 'COST', 'PARTNER', 'SYSTEM'];

/**
 * New Swiss hero. Signature gimmick: ONE living red dot ("Nong Dot") floats above
 * the five cards and physically travels with the swipe — it stretches like liquid
 * mid-flight, then lands as a different instrument on each slide
 * (gauge core → network hub → vault lock → live beacon → radar origin).
 */
export function PitchHeroCarousel({ audience, metrics, onOpenDetail }: PitchHeroCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [cardW, setCardW] = useState(396);
  const [focus, setFocus] = useState<RingFocus>('TOTAL');
  const [vaultKeys, setVaultKeys] = useState<string[]>(['funder']);
  const [pulse, setPulse] = useState<{ n: number; kind: 'squish' | 'shake' }>({ n: 0, kind: 'squish' });

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => setCardW(Math.max(260, el.clientWidth - 32));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rows = useMemo(() => computeSplit(metrics, audience), [metrics, audience]);
  const anchors = getDotAnchors(cardW);
  const slide = Math.round(progress);
  const unlocked = vaultKeys.length >= 2;

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    setProgress(Math.min(SLIDE_COUNT - 1, Math.max(0, el.scrollLeft / el.clientWidth)));
  };

  const goTo = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(SLIDE_COUNT - 1, idx));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
  };

  const bump = (kind: 'squish' | 'shake' = 'squish') => setPulse((p) => ({ n: p.n + 1, kind }));
  const openSoon = (id: string) => window.setTimeout(() => onOpenDetail(id), 220);

  const handleDotTap = (idx: number) => {
    if (idx === 0) {
      setFocus((f) => FOCUS_ORDER[(FOCUS_ORDER.indexOf(f) + 1) % FOCUS_ORDER.length]);
      bump();
    } else if (idx === 1) {
      bump();
      openSoon('node-makeadot');
    } else if (idx === 2) {
      if (unlocked) {
        bump();
        openSoon('node-vault');
      } else {
        bump('shake');
      }
    } else if (idx === 3) {
      bump();
      openSoon('node-makeadot');
    } else {
      bump();
      openSoon('node-openapp');
    }
  };

  const toggleKey = (id: string) =>
    setVaultKeys((prev) => (prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]));

  /* ---- Living dot physics: interpolate between slide anchors by scroll progress ---- */
  const i0 = Math.floor(progress);
  const i1 = Math.min(SLIDE_COUNT - 1, i0 + 1);
  const f = progress - i0;
  const a0 = anchors[i0];
  const a1 = anchors[i1];
  const stretch = Math.sin(Math.PI * f);
  const d = lerp(a0.d, a1.d, f);
  const dotW = d * (1 + 0.32 * stretch);
  const dotH = d * (1 - 0.1 * stretch);
  const dotX = 16 + lerp(a0.x, a1.x, f) - dotW / 2;
  const dotY = lerp(a0.y, a1.y, f) - dotH / 2;
  const labelOpacity = Math.max(0, 1 - Math.abs(progress - slide) * 4);
  const dotColor = slide === 2 && unlocked ? '#059669' : '#FF1A1A';
  const dotShadow =
    slide === 2 && unlocked ? '0 10px 24px -8px rgba(5,150,105,0.55)' : '0 10px 24px -8px rgba(255,26,26,0.55)';

  const focusRow = rows.find((r) => r.key === focus);
  const dotLabel = (() => {
    if (slide === 0) {
      return focusRow ? (
        <>
          <span className="w-1.5 h-1.5 rounded-full mb-1 ring-1 ring-white" style={{ backgroundColor: focusRow.color }} />
          <span className="text-[18px] font-black tabular-nums tracking-tight">{focusRow.dotValue}</span>
          <span className="text-[10px] font-semibold mt-1 opacity-90">{focusRow.amt}</span>
        </>
      ) : (
        <>
          <span className="text-[19px] font-black tabular-nums tracking-tight">
            {(metrics.projectContract / 1_000_000).toFixed(2)}
          </span>
          <span className="text-[10px] font-semibold mt-1 opacity-90">ล้านบาท · มูลค่าดีล</span>
        </>
      );
    }
    if (slide === 1) {
      return (
        <>
          <span className="text-[15px] font-black tabular-nums tracking-tight">12+1</span>
          <span className="text-[10px] font-semibold mt-0.5 opacity-90">สายงาน</span>
        </>
      );
    }
    if (slide === 2) {
      return (
        <>
          {unlocked ? <LockOpen className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          <span className="text-[10px] font-extrabold tabular-nums mt-1">{vaultKeys.length}/3</span>
        </>
      );
    }
    return null;
  })();

  const pulseAnim =
    pulse.n === 0
      ? undefined
      : pulse.kind === 'shake'
        ? `madDotShake 420ms ${EASE}`
        : `madDotSquish 520ms ${EASE}`;

  return (
    <div className="space-y-2">
      <style>{`
        @keyframes madDotPing { 0% { transform: scale(1); opacity: .22 } 70%, 100% { transform: scale(1.3); opacity: 0 } }
        @keyframes madDotSquish { 0% { transform: scale(1,1) } 30% { transform: scale(1.16,.84) } 55% { transform: scale(.93,1.07) } 80% { transform: scale(1.02,.98) } 100% { transform: scale(1,1) } }
        @keyframes madDotShake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-6px) } 40% { transform: translateX(6px) } 60% { transform: translateX(-3px) } 80% { transform: translateX(3px) } }
        @media (prefers-reduced-motion: reduce) { .mad-anim { animation: none !important } }
      `}</style>

      <div className="relative">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scrollable-content"
        >
          <SlideSplit
            w={cardW}
            anchor={anchors[0]}
            rows={rows}
            focus={focus}
            onFocus={setFocus}
            onOpenDetail={onOpenDetail}
            onDotTap={() => handleDotTap(0)}
          />
          <SlideNetwork w={cardW} anchor={anchors[1]} onOpenDetail={onOpenDetail} onDotTap={() => handleDotTap(1)} />
          <SlideVault
            w={cardW}
            anchor={anchors[2]}
            keys={vaultKeys}
            onToggleKey={toggleKey}
            onOpenDetail={onOpenDetail}
            onDotTap={() => handleDotTap(2)}
          />
          <SlideProof w={cardW} anchor={anchors[3]} onOpenDetail={onOpenDetail} onDotTap={() => handleDotTap(3)} />
          <SlideFuture w={cardW} anchor={anchors[4]} onOpenDetail={onOpenDetail} onDotTap={() => handleDotTap(4)} />
        </div>

        {/* The living Nong Dot — pointer-events none so swipes pass straight through */}
        <div
          aria-hidden
          className="absolute pointer-events-none z-10"
          style={{ left: dotX, top: dotY, width: dotW, height: dotH, maxHeight: HERO_CARD_H }}
        >
          <span
            className="mad-anim absolute inset-0 rounded-full"
            style={{ backgroundColor: dotColor, animation: `madDotPing 2.8s ${EASE} infinite` }}
          />
          <div
            key={pulse.n}
            className="mad-anim relative w-full h-full rounded-full flex flex-col items-center justify-center text-white overflow-hidden"
            style={{
              backgroundColor: dotColor,
              boxShadow: dotShadow,
              transition: 'background-color 320ms ease, box-shadow 320ms ease',
              animation: pulseAnim,
            }}
          >
            <div className="flex flex-col items-center leading-none" style={{ opacity: labelOpacity }}>
              {dotLabel}
            </div>
          </div>
        </div>
      </div>

      {/* Swiss ruler: hairline scale, numbered ticks, red dot glides with the swipe */}
      <div className="px-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => goTo(slide - 1)}
          aria-label="สไลด์ก่อนหน้า"
          className="w-6 h-6 rounded-full border border-slate-900/12 bg-white text-slate-600 hover:border-brand-red hover:text-brand-red flex items-center justify-center shrink-0 transition"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <div className="relative flex-1 h-[26px] mx-2">
          <div className="absolute left-0 right-0 top-[7px] h-px bg-slate-900/15" />
          {SLIDE_TITLES.map((title, i) => (
            <button
              key={title}
              type="button"
              onClick={() => goTo(i)}
              aria-label={title}
              className="absolute top-0 -translate-x-1/2 px-2 flex flex-col items-center"
              style={{ left: `${(i / (SLIDE_COUNT - 1)) * 100}%` }}
            >
              <span className={`w-px h-[15px] ${i === slide ? 'bg-brand-red' : 'bg-slate-900/25'}`} />
              <span
                className={`text-[9px] tabular-nums leading-none mt-0.5 ${
                  i === slide ? 'font-extrabold text-brand-red' : 'font-semibold text-slate-400'
                }`}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
            </button>
          ))}
          <span
            className="absolute top-[3px] w-[9px] h-[9px] -ml-[4.5px] rounded-full bg-brand-red shadow-[0_0_0_3px_rgba(255,26,26,0.15)] pointer-events-none"
            style={{ left: `${(progress / (SLIDE_COUNT - 1)) * 100}%` }}
          />
        </div>

        <button
          type="button"
          onClick={() => goTo(slide + 1)}
          aria-label="สไลด์ถัดไป"
          className="w-6 h-6 rounded-full border border-slate-900/12 bg-white text-slate-600 hover:border-brand-red hover:text-brand-red flex items-center justify-center shrink-0 transition"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
