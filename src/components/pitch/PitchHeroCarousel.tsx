'use client';

import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, Sparkles, Layers } from 'lucide-react';
import { AudienceMode, ThreeStreamMetrics } from './types';
import { fmtCompactThb } from './data';

interface PitchHeroCarouselProps {
  audience: AudienceMode;
  metrics: ThreeStreamMetrics;
  onOpenDetail: (detailId: string) => void;
}

const SLIDE_LABELS = [
  'วงแหวนซ้อน 3 ชั้น',
  'แผนผังทั้งเครือ',
  'คลังพัก 2/3',
  'หลักฐานของจริง',
  'เข็มทิศอนาคต',
];

export function PitchHeroCarousel({
  audience,
  metrics,
  onOpenDetail,
}: PitchHeroCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);

  const goTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(SLIDE_LABELS.length - 1, idx));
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
    if (nextIdx !== slide && nextIdx >= 0 && nextIdx < SLIDE_LABELS.length) {
      setSlide(nextIdx);
    }
  };

  const dotGridRedStyle: React.CSSProperties = {
    backgroundImage: 'radial-gradient(rgba(255,26,26,0.12) 1px, transparent 1px)',
    backgroundSize: '15px 15px',
  };

  const costPct = Math.round((metrics.projectTotalCost / Math.max(1, metrics.projectContract)) * 100);
  const partnerPct = 100 - metrics.systemUbsSharePct;
  const partnerAmt = metrics.projectNetProfit * (partnerPct / 100);
  const sysAmt = metrics.projectNetProfit * (metrics.systemUbsSharePct / 100);

  return (
    <div className="space-y-2">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto snap-x snap-mandatory scrollable-content"
      >
        {/* SLIDE 1: AIRY NEW SWISS 70/20/5/5 — WHITE + BRAND RED CONCENTRIC 3-RING CARD */}
        <div className="w-full shrink-0 snap-center px-4">
          <div
            style={{
              background: 'linear-gradient(145deg, #FFF5F5 0%, #FFFFFF 55%, #FFFFFF 100%)',
            }}
            className="rounded-[22px] border border-red-200/80 p-3.5 h-[172px] flex items-center gap-3 shadow-[0_6px_22px_rgba(255,26,26,0.06)]"
          >
            <div className="relative w-[114px] h-[114px] shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 116 116" className="w-full h-full">
                <circle cx="58" cy="58" r="48" fill="none" stroke="#FEE2E2" strokeWidth="8.5" />
                <circle
                  cx="58"
                  cy="58"
                  r="48"
                  fill="none"
                  stroke="#FF1A1A"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.round((costPct / 100) * 301)} 301`}
                  transform="rotate(-90 58 58)"
                />
                <circle cx="58" cy="58" r="35.5" fill="none" stroke="#ECFDF5" strokeWidth="8.5" />
                <circle
                  cx="58"
                  cy="58"
                  r="35.5"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.round((partnerPct / 100) * 223)} 223`}
                  transform="rotate(-90 58 58)"
                />
                <circle cx="58" cy="58" r="23" fill="none" stroke="#F1F5F9" strokeWidth="8.5" />
                <circle
                  cx="58"
                  cy="58"
                  r="23"
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.round((metrics.systemUbsSharePct / 100) * 145)} 145`}
                  transform="rotate(-90 58 58)"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-[12.5px] font-extrabold text-slate-950 tabular-nums leading-tight">
                  {(metrics.projectContract / 1_000_000).toFixed(2)}
                </span>
                <span className="text-[9px] font-medium text-slate-500">ลบ.</span>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <button
                type="button"
                onClick={() => onOpenDetail('node-vault')}
                className="w-full rounded-xl bg-white hover:bg-red-50/40 border border-red-200/80 px-2.5 py-1.5 flex items-center justify-between text-left transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[9.5px] text-slate-500">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-red shrink-0" />
                    <span className="truncate">กันต้นทุน ({costPct}%)</span>
                  </div>
                  <div className="text-[12px] font-extrabold text-brand-red tabular-nums">
                    {fmtCompactThb(metrics.projectTotalCost)}
                  </div>
                </div>
                <span className="text-red-300 text-xs">›</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenDetail(audience === 'INVESTOR' ? 'node-vault' : 'node-director')}
                className="w-full rounded-xl bg-white hover:bg-emerald-50/40 border border-slate-200 px-2.5 py-1.5 flex items-center justify-between text-left transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[9.5px] text-slate-500">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                    <span className="truncate">
                      {audience === 'INVESTOR'
                        ? `พันธมิตรดีล (${partnerPct}%)`
                        : 'รายได้ Director 3 ท่อ/ด.'}
                    </span>
                  </div>
                  <div className="text-[12px] font-extrabold text-emerald-700 tabular-nums">
                    {fmtCompactThb(
                      audience === 'INVESTOR' ? partnerAmt : metrics.directorTotalMonthly
                    )}
                  </div>
                </div>
                <span className="text-slate-300 text-xs">›</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenDetail('node-openapp')}
                className="w-full rounded-xl bg-white hover:bg-sky-50/40 border border-slate-200 px-2.5 py-1.5 flex items-center justify-between text-left transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[9.5px] text-slate-500">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-600 shrink-0" />
                    <span className="truncate">ระบบ & UBS ({metrics.systemUbsSharePct}%)</span>
                  </div>
                  <div className="text-[12px] font-extrabold text-slate-900 tabular-nums">
                    {fmtCompactThb(sysAmt)}
                  </div>
                </div>
                <span className="text-slate-300 text-xs">›</span>
              </button>
            </div>
          </div>
        </div>

        {/* SLIDE 2: CONSTELLATION MAP (WHITE + RED DOT-GRID) */}
        <div className="w-full shrink-0 snap-center px-4">
          <div
            style={dotGridRedStyle}
            className="rounded-[22px] bg-white border border-red-200/80 p-3.5 h-[172px] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-950 tracking-tight">
                02 // แผนผังเชื่อมระบบทั้งเครือ (แตะโหนด)
              </span>
              <span className="px-2 py-0.5 rounded-full bg-brand-red text-white text-[9px] font-bold">
                TWIN ENGINE
              </span>
            </div>

            <svg viewBox="0 0 340 84" className="w-full h-[86px] overflow-visible">
              <line x1="88" y1="42" x2="122" y2="42" stroke="#FF1A1A" strokeWidth="1.5" strokeDasharray="3 3" />
              <line x1="214" y1="42" x2="246" y2="42" stroke="#FF1A1A" strokeWidth="1.5" strokeDasharray="3 3" />

              <g onClick={() => onOpenDetail('node-magnet')} className="cursor-pointer">
                <rect x="2" y="18" width="86" height="48" rx="13" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.3" />
                <circle cx="14" cy="32" r="3" fill="#D97706" />
                <text x="22" y="35" fill="#111111" fontSize="9.5" fontWeight="700">Digitron 13</text>
                <text x="12" y="51" fill="#64748B" fontSize="8">ประตูหน้าบ้าน + สื่อ</text>
              </g>

              <g onClick={() => onOpenDetail('node-makeadot')} className="cursor-pointer">
                <rect x="122" y="10" width="92" height="58" rx="14" fill="#FF1A1A" stroke="#FF1A1A" strokeWidth="1.5" />
                <circle cx="136" cy="26" r="3.5" fill="#FFFFFF" />
                <text x="145" y="29" fill="#FFFFFF" fontSize="10" fontWeight="700">Make a Dot</text>
                <text x="134" y="45" fill="#FEE2E2" fontSize="8">บอร์ด • เชื่อมดอท</text>
                <text x="134" y="57" fill="#FFFFFF" fontSize="8" fontWeight="600">12+1 อุตสาหกรรม</text>
              </g>

              <g onClick={() => onOpenDetail('node-bigboss')} className="cursor-pointer">
                <rect x="246" y="18" width="92" height="48" rx="13" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.3" />
                <circle cx="258" cy="32" r="3" fill="#0284C7" />
                <text x="266" y="35" fill="#111111" fontSize="9.5" fontWeight="700">BigBoss</text>
                <text x="256" y="51" fill="#64748B" fontSize="8">โรงงาน AI & Plugin</text>
              </g>
            </svg>

            <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100">
              <button type="button" onClick={() => onOpenDetail('node-omnibuild')} className="font-semibold text-slate-900 hover:text-brand-red transition">
                ต้นแบบสาย 01: OmniBuild 5D Pro ›
              </button>
              <button type="button" onClick={() => onOpenDetail('node-openapp')} className="font-bold text-brand-red">
                Open MCP ›
              </button>
            </div>
          </div>
        </div>

        {/* SLIDE 3: PROTECTED VAULT 2/3 & 4 VALUE RAILS */}
        <div className="w-full shrink-0 snap-center px-4">
          <div className="rounded-[22px] bg-white border border-red-200/80 p-3.5 h-[172px] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-950 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-brand-red" />
                03 // คลังพักมูลค่า 2/3 & 4 ช่องทาง
              </span>
              <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-brand-red border border-red-200">
                SAFE VAULT
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { label: 'เงินโอน', dot: '#0284C7' },
                { label: 'เงินสด', dot: '#D97706' },
                { label: 'USDT', dot: '#059669' },
                { label: 'Dot Coin', dot: '#FF1A1A' },
              ].map((r) => (
                <div key={r.label} className="rounded-xl border border-slate-200 bg-slate-50/60 p-2 text-center">
                  <span className="w-2 h-2 rounded-full inline-block mb-1" style={{ backgroundColor: r.dot }} />
                  <div className="text-[10px] font-bold text-slate-900">{r.label}</div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onOpenDetail('node-vault')}
              className="w-full py-1.5 px-3 rounded-xl bg-brand-red hover:bg-red-600 text-white text-[10.5px] font-semibold flex items-center justify-between transition"
            >
              <span>ดูกลไกกุญแจ 3 ฝ่าย และสวัสดิการ UBS ขั้นต่ำ 10%</span>
              <span>›</span>
            </button>
          </div>
        </div>

        {/* SLIDE 4: LIVE PROOF TELEMETRY */}
        <div className="w-full shrink-0 snap-center px-4">
          <div className="rounded-[22px] bg-white border border-red-200/80 p-3.5 h-[172px] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-950 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-brand-red" />
                04 // หลักฐานของจริงที่รันแล้ว
              </span>
              <span className="text-[9.5px] font-bold text-emerald-700">VERIFIED</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onOpenDetail('node-makeadot')}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-left hover:border-brand-red transition"
              >
                <div className="text-[9.5px] text-slate-500">Make a Dot DB จริง</div>
                <div className="text-xs font-extrabold text-slate-950 mt-0.5">43 เควสต์ / 12.51 ลบ.</div>
              </button>
              <button
                type="button"
                onClick={() => onOpenDetail('node-omnibuild')}
                className="rounded-xl border border-red-200 bg-red-50/50 p-2.5 text-left hover:border-brand-red transition"
              >
                <div className="text-[9.5px] text-slate-500">Director 01 Flagship</div>
                <div className="text-xs font-extrabold text-brand-red mt-0.5">OmniBuild 5D Pro</div>
              </button>
            </div>
            <div className="text-[10px] text-slate-600 flex items-center justify-between pt-1 border-t border-slate-100">
              <span>+ BigBoss Factory (9 โมดูล) + Digitron AI + Suno</span>
              <button type="button" onClick={() => onOpenDetail('node-magnet')} className="font-bold text-brand-red">
                รายละเอียด ›
              </button>
            </div>
          </div>
        </div>

        {/* SLIDE 5: ROADMAP & MYSTERY DOTS */}
        <div className="w-full shrink-0 snap-center px-4">
          <div
            style={dotGridRedStyle}
            className="rounded-[22px] bg-white border border-red-200/80 p-3.5 h-[172px] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-950 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-red" />
                05 // วันนี้ vs ดอทปริศนาแห่งอนาคต
              </span>
              <span className="text-[9px] font-bold text-brand-red">NEW SWISS</span>
            </div>
            <div className="space-y-1.5">
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 flex items-center justify-between text-[10.5px]">
                <span className="font-bold text-slate-950">วันนี้ (Phase 1–3)</span>
                <span className="text-slate-600">12+1 หมวด • Vault 2/3 • Open Plugin</span>
              </div>
              <div className="rounded-xl bg-red-50/70 border border-red-200 px-3 py-1.5 flex items-center justify-between text-[10.5px]">
                <span className="font-bold text-brand-red">Mystery Dots 01–04</span>
                <span className="text-slate-700">Synergy Engine • Oracle of Success</span>
              </div>
            </div>
            <button type="button" onClick={() => onOpenDetail('node-openapp')} className="text-[10.5px] font-bold text-brand-red text-left">
              ดูแผนสถาปัตยกรรมรองรับอนาคตและ MCP ›
            </button>
          </div>
        </div>
      </div>

      {/* Airy Red-Accented Indicator Bar (Zero Black Slabs) */}
      <div className="px-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => goTo(slide - 1)}
          aria-label="สไลด์ก่อนหน้า"
          className="w-6 h-6 rounded-full border border-slate-200 bg-white text-slate-600 hover:border-brand-red hover:text-brand-red flex items-center justify-center transition"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-1.5">
          {SLIDE_LABELS.map((label, idx) =>
            idx === slide ? (
              <button
                key={label}
                type="button"
                onClick={() => goTo(idx)}
                className="h-[22px] px-2.5 rounded-full bg-red-50 border border-red-200 text-brand-red text-[10px] font-bold flex items-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-brand-red" />
                <span>{label}</span>
                <span className="text-red-400 tabular-nums">
                  {idx + 1}/{SLIDE_LABELS.length}
                </span>
              </button>
            ) : (
              <button
                key={label}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={label}
                className="w-2 h-2 rounded-full bg-red-200/70 hover:bg-brand-red transition"
              />
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => goTo(slide + 1)}
          aria-label="สไลด์ถัดไป"
          className="w-6 h-6 rounded-full border border-slate-200 bg-white text-slate-600 hover:border-brand-red hover:text-brand-red flex items-center justify-center transition"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
