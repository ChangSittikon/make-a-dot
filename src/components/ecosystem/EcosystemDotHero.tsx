'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { EcosystemTool } from '@/lib/ecosystem-tools/types';
import {
  DialFocus,
  ECO_HERO_H,
  ECO_SLIDE_COUNT,
  ECO_SLIDE_TITLES,
  EcoSatelliteNode,
  JOURNEY_STEPS,
  JourneyStep,
  SlideEcoConstellation,
  SlideEcoDial,
  SlideEcoJourney,
  buildEcoZoneMeta,
  getEcoDotAnchors,
} from './EcosystemDotSlides';

interface EcosystemDotHeroProps {
  activeSidebarTab: string;
  tools: EcosystemTool[];
  categoryTitle: string;
  onSelectSidebarTab: (tabId: string) => void;
  onOpenTool: (tool: EcosystemTool) => void;
  onJumpToCapital?: () => void;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const EASE = 'cubic-bezier(0.32,0.72,0,1)';
const FOCUS_ORDER: DialFocus[] = ['TOTAL', 'R1', 'R2', 'R3'];
const JOURNEY_ORDER: JourneyStep[] = ['BOARD', 'CAPITAL', 'WALLET'];
const AUTO_INTERVAL_MS = 6500;

export function EcosystemDotHero({
  activeSidebarTab,
  tools,
  categoryTitle,
  onSelectSidebarTab,
  onOpenTool,
  onJumpToCapital,
}: EcosystemDotHeroProps) {
  const router = useRouter();
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [cardW, setCardW] = useState(332);
  const [focus, setFocus] = useState<DialFocus>('TOTAL');
  const [journeyStep, setJourneyStep] = useState<JourneyStep>('BOARD');
  const [pulse, setPulse] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isInteracting, setIsInteracting] = useState(false);

  const prevZoneRef = useRef(activeSidebarTab);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => setCardW(Math.max(240, el.clientWidth - 4));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* React to left Swiss rail switches with a tactile squish pulse & dial reset */
  useEffect(() => {
    if (prevZoneRef.current !== activeSidebarTab) {
      prevZoneRef.current = activeSidebarTab;
      setFocus('TOTAL');
      setPulse((n) => n + 1);
    }
  }, [activeSidebarTab]);

  /* Gentle auto-advance across the 3 living scenes */
  useEffect(() => {
    if (!autoPlay || isInteracting) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      const el = trackRef.current;
      if (!el || !el.clientWidth) return;
      const currentIdx = Math.round(el.scrollLeft / el.clientWidth);
      const nextIdx = (currentIdx + 1) % ECO_SLIDE_COUNT;
      el.scrollTo({ left: nextIdx * el.clientWidth, behavior: 'smooth' });
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [autoPlay, isInteracting]);

  const isWide = cardW >= 460;
  const meta = useMemo(
    () => buildEcoZoneMeta(activeSidebarTab, tools, categoryTitle, isWide),
    [activeSidebarTab, tools, categoryTitle, isWide]
  );
  const anchors = getEcoDotAnchors(cardW);
  const slide = Math.round(progress);

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    setProgress(Math.min(ECO_SLIDE_COUNT - 1, Math.max(0, el.scrollLeft / el.clientWidth)));
  };

  const goTo = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(ECO_SLIDE_COUNT - 1, idx));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
  };

  const handleDotTap = (idx: number) => {
    setPulse((n) => n + 1);
    if (idx === 0) {
      setFocus((f) => FOCUS_ORDER[(FOCUS_ORDER.indexOf(f) + 1) % FOCUS_ORDER.length]);
    } else if (idx === 2) {
      setJourneyStep((s) => JOURNEY_ORDER[(JOURNEY_ORDER.indexOf(s) + 1) % JOURNEY_ORDER.length]);
    }
  };

  const handleSatelliteAction = (action: EcoSatelliteNode['action']) => {
    setPulse((n) => n + 1);
    if (action === 'SECONDARY_ZONE') {
      onSelectSidebarTab('universal');
    } else if (action === 'CAPITAL') {
      if (onJumpToCapital) onJumpToCapital();
      else router.push('/ecosystem?tab=CAPITAL');
    } else if (action === 'WALLET') {
      router.push('/wallet');
    } else if (action === 'BOARD') {
      router.push('/board');
    } else if (action === 'OPEN_FIRST_TOOL' && tools[0]) {
      onOpenTool(tools[0]);
    }
  };

  /* ---- Continuous Living Red Dot physics ---- */
  const i0 = Math.floor(progress);
  const i1 = Math.min(ECO_SLIDE_COUNT - 1, i0 + 1);
  const f = progress - i0;
  const a0 = anchors[i0];
  const a1 = anchors[i1];
  const stretch = Math.sin(Math.PI * f);
  const d = lerp(a0.d, a1.d, f);
  const dotW = d * (1 + 0.32 * stretch);
  const dotH = d * (1 - 0.1 * stretch);
  const dotX = 2 + lerp(a0.x, a1.x, f) - dotW / 2;
  const dotY = lerp(a0.y, a1.y, f) - dotH / 2;
  const labelOpacity = Math.max(0, 1 - Math.abs(progress - slide) * 4);

  const activeJourney = JOURNEY_STEPS.find((s) => s.id === journeyStep) || JOURNEY_STEPS[0];
  const focusRow = meta.rows.find((r) => r.key === focus);

  const dotColor = slide === 2 ? activeJourney.color : slide === 0 && focusRow ? focusRow.color : '#FF1A1A';
  const dotShadow =
    dotColor === '#059669'
      ? '0 10px 24px -8px rgba(5,150,105,0.55)'
      : dotColor === '#0284C7'
      ? '0 10px 24px -8px rgba(2,132,199,0.55)'
      : dotColor === '#D97706'
      ? '0 10px 24px -8px rgba(217,119,6,0.55)'
      : '0 10px 24px -8px rgba(255,26,26,0.55)';

  const dotContent = (() => {
    if (slide === 0) {
      if (focusRow) {
        return (
          <>
            <span className="text-[17px] font-black tabular-nums leading-none tracking-tight">
              {focusRow.dotValue}
            </span>
            <span className="mt-1 text-[10px] font-semibold opacity-95">{focusRow.dotSub}</span>
          </>
        );
      }
      return (
        <>
          <span className="text-[22px] font-black tabular-nums leading-[0.85] tracking-[-0.04em]">
            {meta.posterCount}
          </span>
          <span className="mt-1 text-[10px] font-semibold opacity-95">{meta.dotTotalSub}</span>
        </>
      );
    }
    if (slide === 1) {
      return (
        <>
          <span className="text-[12px] font-black tabular-nums leading-none">DOT</span>
          <span className="mt-0.5 text-[10px] font-semibold opacity-90">เชื่อม</span>
        </>
      );
    }
    return (
      <>
        <span className="text-[16px] font-black tabular-nums leading-none tracking-tight">
          {activeJourney.dotText}
        </span>
        <span className="mt-0.5 text-[10px] font-semibold opacity-95">{activeJourney.dotSub}</span>
      </>
    );
  })();

  return (
    <section
      aria-label="จุดแดงนำทางโซนนี้"
      className="space-y-2"
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onTouchStart={() => setIsInteracting(true)}
      onTouchEnd={() => setIsInteracting(false)}
    >
      <style>{`
        @keyframes ecoDotPing { 0% { transform: scale(1); opacity: .2 } 70%, 100% { transform: scale(1.28); opacity: 0 } }
        @keyframes ecoDotSquish { 0% { transform: scale(1,1) } 30% { transform: scale(1.16,.84) } 55% { transform: scale(.93,1.07) } 80% { transform: scale(1.02,.98) } 100% { transform: scale(1,1) } }
        @media (prefers-reduced-motion: reduce) { .eco-dot-anim { animation: none !important } }
      `}</style>

      <div className="relative">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          <SlideEcoDial
            w={cardW}
            anchor={anchors[0]}
            meta={meta}
            focus={focus}
            onFocus={(next) => {
              setFocus(next);
              setPulse((n) => n + 1);
            }}
            onDotTap={() => handleDotTap(0)}
          />
          <SlideEcoConstellation
            w={cardW}
            anchor={anchors[1]}
            meta={meta}
            onSatelliteAction={handleSatelliteAction}
            onDotTap={() => handleDotTap(1)}
          />
          <SlideEcoJourney
            w={cardW}
            anchor={anchors[2]}
            step={journeyStep}
            onSelectStep={(s) => {
              setJourneyStep(s);
              setPulse((n) => n + 1);
            }}
            onDotTap={() => handleDotTap(2)}
          />
        </div>

        {/* Single living floating Nong Dot across all 3 scenes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-10"
          style={{ left: dotX, top: dotY, width: dotW, height: dotH, maxHeight: ECO_HERO_H }}
        >
          <span
            className="eco-dot-anim absolute inset-0 rounded-full"
            style={{
              backgroundColor: dotColor,
              animation: `ecoDotPing 2.9s ${EASE} infinite`,
            }}
          />
          <div
            key={pulse}
            className="eco-dot-anim relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-full text-white"
            style={{
              backgroundColor: dotColor,
              boxShadow: dotShadow,
              transition: 'background-color 320ms ease, box-shadow 320ms ease',
              animation: pulse > 0 ? `ecoDotSquish 480ms ${EASE}` : undefined,
            }}
          >
            <div
              className="flex flex-col items-center leading-none text-center"
              style={{ opacity: labelOpacity }}
            >
              {dotContent}
            </div>
          </div>
        </div>
      </div>

      {/* Swiss Hairline Ruler (01 — 02 — 03) + Pause/Play */}
      <div className="flex items-center gap-1.5 px-0.5">
        <button
          type="button"
          onClick={() => goTo(slide - 1)}
          aria-label="มุมมองก่อนหน้า"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-600 transition hover:border-[#FF1A1A] hover:text-[#FF1A1A] cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="relative mx-1.5 h-[28px] flex-1">
          <div className="absolute right-0 left-0 top-[8px] h-px bg-slate-900/15" />
          {ECO_SLIDE_TITLES.map((title, i) => (
            <button
              key={title}
              type="button"
              onClick={() => goTo(i)}
              aria-label={title}
              className="absolute top-0 flex -translate-x-1/2 flex-col items-center px-2 cursor-pointer"
              style={{ left: `${(i / (ECO_SLIDE_COUNT - 1)) * 100}%` }}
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
            style={{ left: `${(progress / (ECO_SLIDE_COUNT - 1)) * 100}%` }}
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
          aria-label="มุมมองถัดไป"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-600 transition hover:border-[#FF1A1A] hover:text-[#FF1A1A] cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
