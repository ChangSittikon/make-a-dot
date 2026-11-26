'use client';

import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, Sparkles, Layers } from 'lucide-react';
import { AudienceMode, ThreeStreamMetrics } from './types';
import { HERO_SLIDE_LABELS, fmtCompactThb } from './data';

interface PitchHeroCarouselProps {
  audience: AudienceMode;
  metrics: ThreeStreamMetrics;
  onOpenDetail: (detailId: string) => void;
}

export function PitchHeroCarousel({
  audience,
  metrics,
  onOpenDetail,
}: PitchHeroCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);

  const goTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(HERO_SLIDE_LABELS.length - 1, idx));
    setSlide(clamped);
    if (trackRef.current) {
      trackRef.current.scrollTo({
        left: clamped * trackRef.current.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleScroll = () => {
    if (!trackRef.current || !trackRef.current.clientWidth) return;
    const nextIdx = Math.round(trackRef.current.scrollLeft / trackRef.current.clientWidth);
    if (nextIdx !== slide && nextIdx >= 0 && nextIdx < HERO_SLIDE_LABELS.length) {
      setSlide(nextIdx);
    }
  };

  const dotGridStyle: React.CSSProperties = {
    backgroundImage: 'radial-gradient(rgba(15,23,42,0.12) 1px, transparent 1px)',
    backgroundSize: '14px 14px',
  };

  return (
    <div className="space-y-2">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto snap-x snap-mandatory scrollable-content"
      >
        {/* SLIDE 1: INTERACTIVE CONSTELLATION MAP */}
        <div className="w-full shrink-0 snap-center px-4">
          <div
            style={dotGridStyle}
            className="rounded-2xl bg-white border border-slate-900 p-3.5 h-[168px] flex flex-col justify-between relative overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-950 tracking-tight">
                01 // แผนผังเชื่อมระบบทั้งเครือ (แตะโหนดเพื่อดูลึก)
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-950 text-white text-[9.5px] font-semibold">
                TWIN ENGINE
              </span>
            </div>

            <svg viewBox="0 0 340 84" className="w-full h-[86px] overflow-visible">
              <line x1="88" y1="42" x2="122" y2="42" stroke="#0F172A" strokeWidth="1.4" strokeDasharray="3 3" />
              <line x1="214" y1="42" x2="246" y2="42" stroke="#FF1A1A" strokeWidth="1.6" strokeDasharray="3 3" />
              <line x1="168" y1="66" x2="168" y2="82" stroke="#94A3B8" strokeWidth="1.2" />

              <g onClick={() => onOpenDetail('node-magnet')} className="cursor-pointer">
                <rect x="2" y="18" width="86" height="48" rx="12" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
                <circle cx="14" cy="32" r="3" fill="#0F172A" />
                <text x="22" y="35" fill="#0F172A" fontSize="9.5" fontWeight="700">Digitron 13</text>
                <text x="12" y="51" fill="#64748B" fontSize="8">ประตูหน้าบ้าน + สื่อ</text>
              </g>

              <g onClick={() => onOpenDetail('node-makeadot')} className="cursor-pointer">
                <rect x="122" y="10" width="92" height="58" rx="14" fill="#0F172A" stroke="#0F172A" strokeWidth="1.5" />
                <circle cx="136" cy="26" r="3.5" fill="#FF1A1A" />
                <text x="145" y="29" fill="#FFFFFF" fontSize="10" fontWeight="700">Make a Dot</text>
                <text x="134" y="45" fill="#CBD5E1" fontSize="8">บอร์ด • เชื่อมดอท</text>
                <text x="134" y="57" fill="#FCA5A5" fontSize="8" fontWeight="600">12+1 อุตสาหกรรม</text>
              </g>

              <g onClick={() => onOpenDetail('node-bigboss')} className="cursor-pointer">
                <rect x="246" y="18" width="92" height="48" rx="12" fill="#FFFFFF" stroke="#FF1A1A" strokeWidth="1.3" />
                <circle cx="258" cy="32" r="3" fill="#FF1A1A" />
                <text x="266" y="35" fill="#0F172A" fontSize="9.5" fontWeight="700">BigBoss</text>
                <text x="256" y="51" fill="#64748B" fontSize="8">โรงงาน AI & Plugin</text>
              </g>
            </svg>

            <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-200/80">
              <button
                type="button"
                onClick={() => onOpenDetail('node-omnibuild')}
                className="font-semibold text-slate-900 hover:text-brand-red transition"
              >
                ต้นแบบสาย 01: OmniBuild 5D Pro ›
              </button>
              <button
                type="button"
                onClick={() => onOpenDetail('node-openapp')}
                className="font-semibold text-brand-red"
              >
                Open MCP ›
              </button>
            </div>
          </div>
        </div>

        {/* SLIDE 2: 3-STREAM ECONOMY CONCENTRIC RINGS */}
        <div className="w-full shrink-0 snap-center px-4">
          <div className="rounded-2xl bg-white border border-slate-900 p-3.5 h-[168px] flex items-center gap-3">
            <div className="relative w-[112px] h-[112px] shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 110 110" className="w-full h-full">
                <circle cx="55" cy="55" r="46" fill="none" stroke="#E2E8F0" strokeWidth="7" />
                <circle cx="55" cy="55" r="46" fill="none" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" strokeDasharray="210 290" transform="rotate(-90 55 55)" />
                <circle cx="55" cy="55" r="34" fill="none" stroke="#FEE2E2" strokeWidth="7" />
                <circle cx="55" cy="55" r="34" fill="none" stroke="#FF1A1A" strokeWidth="7" strokeLinecap="round" strokeDasharray="155 215" transform="rotate(-90 55 55)" />
                <circle cx="55" cy="55" r="22" fill="none" stroke="#F1F5F9" strokeWidth="7" />
                <circle cx="55" cy="55" r="22" fill="none" stroke="#64748B" strokeWidth="7" strokeLinecap="round" strokeDasharray="92 140" transform="rotate(-90 55 55)" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[8.5px] font-semibold text-slate-500">3 ท่อ/เดือน</span>
                <span className="text-[11px] font-extrabold text-slate-950 tabular-nums">
                  {fmtCompactThb(metrics.ecosystemVolumeMonthly)}
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="text-[10.5px] font-bold text-slate-950">
                {audience === 'INVESTOR' ? '02 // แรงขับเคลื่อนรายได้ 3 ท่อ' : '02 // รายได้ Director 3 ท่อ'}
              </div>
              <button
                type="button"
                onClick={() => onOpenDetail('node-director')}
                className="w-full text-left rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 flex items-center justify-between"
              >
                <span className="text-[10px] font-medium text-slate-700 truncate">1. งานรายวัน (Bounty)</span>
                <span className="text-[10.5px] font-bold text-slate-950 tabular-nums">
                  {fmtCompactThb(audience === 'INVESTOR' ? metrics.bountyGmvMonthly : metrics.directorBountyShareMonthly)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenDetail('node-vault')}
                className="w-full text-left rounded-lg bg-red-50/60 border border-red-200/80 px-2.5 py-1.5 flex items-center justify-between"
              >
                <span className="text-[10px] font-medium text-slate-800 truncate">2. โครงการร่วมทุน</span>
                <span className="text-[10.5px] font-bold text-brand-red tabular-nums">
                  {fmtCompactThb(audience === 'INVESTOR' ? metrics.investorProjectProfit : metrics.directorProjectFee)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenDetail('node-openapp')}
                className="w-full text-left rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 flex items-center justify-between"
              >
                <span className="text-[10px] font-medium text-slate-700 truncate">3. เครื่องมือ & ปลั๊กอิน</span>
                <span className="text-[10.5px] font-bold text-slate-950 tabular-nums">
                  {fmtCompactThb(audience === 'INVESTOR' ? metrics.platformToolShareMonthly : metrics.directorToolShareMonthly)}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* SLIDE 3: PROTECTED VAULT 2/3 & UBS */}
        <div className="w-full shrink-0 snap-center px-4">
          <div className="rounded-2xl bg-slate-950 text-white border border-slate-950 p-3.5 h-[168px] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                <Lock className="w-3.5 h-3.5 text-brand-red" />
                <span>03 // คลังพักมูลค่า 2/3 & กองทุน UBS</span>
              </div>
              <span className="text-[9.5px] px-2 py-0.5 rounded-full border border-white/20 text-slate-200">
                4 VALUE RAILS
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-white/5 border border-white/10 p-2">
                <div className="text-[9px] text-slate-400">ชั้น 1 กันต้นทุน</div>
                <div className="text-xs font-bold tabular-nums mt-0.5">
                  {fmtCompactThb(metrics.projectTotalCost)}
                </div>
              </div>
              <div className="rounded-xl bg-brand-red/15 border border-brand-red/50 p-2">
                <div className="text-[9px] text-red-200">ชั้น 2 กำไรแบ่งปัน</div>
                <div className="text-xs font-bold text-white tabular-nums mt-0.5">
                  {fmtCompactThb(metrics.projectNetProfit)}
                </div>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-2">
                <div className="text-[9px] text-slate-400">กองทุน UBS (10%)</div>
                <div className="text-xs font-bold tabular-nums mt-0.5">
                  {fmtCompactThb(metrics.ubsProjectFund)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenDetail('node-vault')}
              className="w-full py-1.5 px-3 rounded-lg bg-white text-slate-950 text-[10.5px] font-bold flex items-center justify-between hover:bg-slate-100 transition"
            >
              <span>ดูกลไกกุญแจ 3 ฝ่าย และช่องทางโอน / สด / USDT / Coin</span>
              <span>›</span>
            </button>
          </div>
        </div>

        {/* SLIDE 4: LIVE PROOF TELEMETRY */}
        <div className="w-full shrink-0 snap-center px-4">
          <div className="rounded-2xl bg-white border border-slate-900 p-3.5 h-[168px] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-950 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-brand-red" />
                04 // หลักฐานของจริงที่สร้างและรันแล้ว
              </span>
              <span className="text-[9.5px] font-bold text-brand-red">VERIFIED</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onOpenDetail('node-makeadot')}
                className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left hover:border-slate-900 transition"
              >
                <div className="text-[9.5px] text-slate-500">Make a Dot DB จริง</div>
                <div className="text-xs font-extrabold text-slate-950 mt-0.5">43 เควสต์ / 12.51 ลบ.</div>
              </button>
              <button
                type="button"
                onClick={() => onOpenDetail('node-omnibuild')}
                className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left hover:border-brand-red transition"
              >
                <div className="text-[9.5px] text-slate-500">Director 01 Flagship</div>
                <div className="text-xs font-extrabold text-brand-red mt-0.5">OmniBuild 5D Pro</div>
              </button>
            </div>
            <div className="text-[10px] text-slate-600 flex items-center justify-between pt-1 border-t border-slate-100">
              <span>+ BigBoss Factory (9 โมดูล) + Digitron AI + Suno</span>
              <button
                type="button"
                onClick={() => onOpenDetail('node-magnet')}
                className="font-bold text-slate-950"
              >
                รายละเอียด ›
              </button>
            </div>
          </div>
        </div>

        {/* SLIDE 5: ROADMAP & MYSTERY DOTS */}
        <div className="w-full shrink-0 snap-center px-4">
          <div
            style={dotGridStyle}
            className="rounded-2xl bg-slate-50 border border-slate-900 p-3.5 h-[168px] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-950 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-red" />
                05 // วันนี้ vs ดอทปริศนาแห่งอนาคต
              </span>
              <span className="text-[9.5px] font-semibold text-slate-600">ETERNITY CORE</span>
            </div>
            <div className="space-y-1.5">
              <div className="rounded-lg bg-white border border-slate-200 px-3 py-1.5 flex items-center justify-between text-[10.5px]">
                <span className="font-bold text-slate-950">วันนี้ (Phase 1–3)</span>
                <span className="text-slate-600">12+1 อุตสาหกรรม • Vault 2/3 • Open Plugin</span>
              </div>
              <div className="rounded-lg bg-white border border-red-200 px-3 py-1.5 flex items-center justify-between text-[10.5px]">
                <span className="font-bold text-brand-red">Mystery Dots 01–04</span>
                <span className="text-slate-700">Synergy Engine • Oracle of Success</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenDetail('node-openapp')}
              className="text-[10.5px] font-bold text-slate-950 hover:text-brand-red text-left"
            >
              ดูแผนสถาปัตยกรรมรองรับอนาคตและ MCP ›
            </button>
          </div>
        </div>
      </div>

      {/* Carousel Controls */}
      <div className="px-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => goTo(slide - 1)}
          aria-label="สไลด์ก่อนหน้า"
          className="w-6 h-6 rounded-full border border-slate-300 bg-white text-slate-700 hover:border-slate-950 flex items-center justify-center transition"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-1.5">
          {HERO_SLIDE_LABELS.map((label, idx) =>
            idx === slide ? (
              <button
                key={label}
                type="button"
                onClick={() => goTo(idx)}
                className="h-[22px] px-2.5 rounded-full bg-slate-950 text-white text-[10px] font-semibold flex items-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-brand-red" />
                <span>{label}</span>
                <span className="text-slate-400 tabular-nums">
                  {idx + 1}/{HERO_SLIDE_LABELS.length}
                </span>
              </button>
            ) : (
              <button
                key={label}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={label}
                className="w-2 h-2 rounded-full bg-slate-300 hover:bg-slate-600 transition"
              />
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => goTo(slide + 1)}
          aria-label="สไลด์ถัดไป"
          className="w-6 h-6 rounded-full border border-slate-300 bg-white text-slate-700 hover:border-slate-950 flex items-center justify-center transition"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
