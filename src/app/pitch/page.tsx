'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, FileText, Monitor, Smartphone } from 'lucide-react';
import { BottomTabBar } from '@/components/shared/BottomTabBar';
import { PitchHeroCarousel } from '@/components/pitch/PitchHeroCarousel';
import { PitchSimulatorTab } from '@/components/pitch/PitchSimulatorTab';
import { PitchDetailSheet } from '@/components/pitch/PitchDetailSheet';
import { PitchVaultTab, PitchProofTab } from '@/components/pitch/PitchVaultProofTabs';
import {
  DEFAULT_SIM_STATE,
  DETAIL_SHEETS,
  computeThreeStreamMetrics,
  fmtCompactThb,
} from '@/components/pitch/data';
import { AudienceMode, PitchTab, SimState } from '@/components/pitch/types';

export default function PitchHubPage() {
  const [viewMode, setViewMode] = useState<'MOBILE' | 'PC'>('MOBILE');
  const [audience, setAudience] = useState<AudienceMode>('INVESTOR');
  const [activeTab, setActiveTab] = useState<PitchTab>('OVERVIEW');
  const [sim, setSim] = useState<SimState>(DEFAULT_SIM_STATE);
  const [activeDetailId, setActiveDetailId] = useState<string | null>(null);

  const metrics = useMemo(() => computeThreeStreamMetrics(sim), [sim]);
  const activeDetail = activeDetailId ? DETAIL_SHEETS[activeDetailId] || null : null;

  const handlePatchSim = (patch: Partial<SimState>) => {
    setSim((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F8FAFC] font-prompt sm:py-6">
      <div
        className={`relative bg-[#FAFAFB] flex flex-col overflow-hidden shadow-[0_24px_70px_rgba(15,23,42,0.10)] transition-all duration-300 ${
          viewMode === 'MOBILE'
            ? 'w-full h-dvh sm:w-[430px] sm:h-[900px] sm:rounded-[44px] sm:border-[10px] sm:border-slate-900'
            : 'w-full max-w-[960px] h-dvh sm:h-[880px] sm:rounded-3xl sm:border sm:border-slate-200'
        }`}
      >
        {/* Top New Swiss (70 White / 20 Red / 5 Black / 5 Other) Brand Bar */}
        <header className="shrink-0 bg-white border-b border-slate-100 pt-3.5 pb-2.5 space-y-2.5 z-20">
          <div className="px-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full bg-brand-red shrink-0"
                style={{ animation: 'breathe 3s cubic-bezier(0.32, 0.72, 0, 1) infinite' }}
              />
              <span className="text-xs font-extrabold tracking-tight text-slate-950 truncate">
                MAKE A DOT
              </span>
              <span className="px-2 py-0.5 rounded-full border border-red-200 bg-red-50 text-[9px] font-bold tracking-wider text-brand-red whitespace-nowrap">
                NEW SWISS
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                href="/docs"
                className="h-7 px-2.5 rounded-full border border-red-200 bg-white hover:bg-brand-red hover:text-white hover:border-brand-red text-brand-red text-[10.5px] font-bold flex items-center gap-1 transition whitespace-nowrap"
              >
                <FileText className="w-3 h-3" />
                <span>เอกสาร 5 ชุด</span>
              </Link>
              <button
                type="button"
                onClick={() => setViewMode((v) => (v === 'MOBILE' ? 'PC' : 'MOBILE'))}
                className="hidden sm:flex h-7 w-7 rounded-full border border-slate-200 bg-white hover:border-brand-red hover:text-brand-red items-center justify-center text-slate-600 transition"
                title="สลับขนาดหน้าจอ"
              >
                {viewMode === 'MOBILE' ? (
                  <Monitor className="w-3.5 h-3.5" />
                ) : (
                  <Smartphone className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Airy White & Red Audience Switcher (Zero Heavy Black Bars) */}
          <div className="px-4">
            <div className="p-1 rounded-xl bg-red-50/70 border border-red-100 grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => setAudience('INVESTOR')}
                className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                  audience === 'INVESTOR'
                    ? 'bg-brand-red text-white shadow-xs'
                    : 'text-slate-700 hover:text-brand-red'
                }`}
              >
                มุมมองผู้สนับสนุนทุน
              </button>
              <button
                type="button"
                onClick={() => setAudience('DIRECTOR')}
                className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                  audience === 'DIRECTOR'
                    ? 'bg-brand-red text-white shadow-xs'
                    : 'text-slate-700 hover:text-brand-red'
                }`}
              >
                มุมมอง Director 12+1 สายงาน
              </button>
            </div>
          </div>

          {/* 5-Slide Airy New Swiss Hero Carousel */}
          <PitchHeroCarousel
            audience={audience}
            metrics={metrics}
            onOpenDetail={(id) => setActiveDetailId(id)}
          />
        </header>

        {/* Clean White + Red Underline Sub-Navigation */}
        <div className="shrink-0 bg-white border-b border-slate-100 px-4 py-2 grid grid-cols-4 gap-1.5">
          {(
            [
              { id: 'OVERVIEW', label: 'ภาพรวม' },
              { id: 'SIMULATOR', label: 'จำลอง 3 ท่อ' },
              { id: 'VAULT', label: 'คลังพัก 2/3' },
              { id: 'PROOF', label: 'หลักฐานจริง' },
            ] as { id: PitchTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`py-1.5 rounded-lg text-[10.5px] font-bold transition whitespace-nowrap border ${
                activeTab === t.id
                  ? 'bg-red-50 text-brand-red border-red-200'
                  : 'bg-white text-slate-600 border-slate-200/80 hover:border-red-200 hover:text-brand-red'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Main Scrollable Viewport */}
        <main className="flex-1 overflow-y-auto scrollable-content px-4 py-3.5 space-y-3">
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-2.5">
              {/* Row 1: Two Balanced Pure White + Micro-Accent Bento Cards */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveDetailId('node-makeadot')}
                  style={{
                    borderColor: 'rgba(255, 26, 26, 0.24)',
                    background: 'linear-gradient(155deg, rgba(255,26,26,0.05) 0%, #FFFFFF 68%)',
                  }}
                  className="rounded-[20px] border p-3.5 text-left flex flex-col justify-between min-h-[112px] active:scale-[0.985] transition shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-2 h-2 rounded-full bg-brand-red" />
                    <ArrowUpRight className="w-3.5 h-3.5 text-red-400" />
                  </div>
                  <div className="my-1.5">
                    <div className="text-xs font-bold text-slate-950">Make a Dot Core</div>
                    <div className="text-[9.5px] text-slate-500 mt-0.5">น้องดอท • บอร์ด • Sandbox Seed</div>
                  </div>
                  <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
                    <span className="text-sm font-extrabold text-brand-red tabular-nums">43 งานจำลอง (Seed)</span>
                    <span className="text-[10.5px] font-bold text-slate-800 tabular-nums">12.51 ลบ.</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveDetailId('node-bigboss')}
                  style={{
                    borderColor: 'rgba(2, 132, 199, 0.22)',
                    background: 'linear-gradient(155deg, rgba(2,132,199,0.04) 0%, #FFFFFF 68%)',
                  }}
                  className="rounded-[20px] border p-3.5 text-left flex flex-col justify-between min-h-[112px] active:scale-[0.985] transition shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-2 h-2 rounded-full bg-sky-600" />
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <div className="my-1.5">
                    <div className="text-xs font-bold text-slate-950">BigBoss Factory</div>
                    <div className="text-[9.5px] text-slate-500 mt-0.5">บันไดคู่สร้าง AI & Plugin</div>
                  </div>
                  <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
                    <span className="text-sm font-extrabold text-sky-600 tabular-nums">9 โมดูล</span>
                    <span className="text-[10.5px] font-bold text-slate-800">เชื่อมต่อระบบเปิด</span>
                  </div>
                </button>
              </div>

              {/* Row 2: Asymmetric Bento (Tall Featured Red-White Left + 2 Stacked Right) */}
              <div className="grid grid-cols-[1.06fr_1fr] gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveDetailId(audience === 'INVESTOR' ? 'node-vault' : 'node-director')
                  }
                  style={{
                    borderColor: 'rgba(255, 26, 26, 0.30)',
                    background: 'linear-gradient(160deg, rgba(255,26,26,0.07) 0%, #FFFFFF 66%)',
                  }}
                  className="rounded-[20px] border p-3.5 text-left flex flex-col justify-between min-h-[196px] active:scale-[0.985] transition shadow-[0_2px_12px_rgba(255,26,26,0.05)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-2 h-2 rounded-full bg-brand-red" />
                    <ArrowUpRight className="w-3.5 h-3.5 text-brand-red" />
                  </div>

                  <div className="my-2 space-y-1.5">
                    <div className="text-[9.5px] font-bold tracking-wider uppercase text-brand-red">
                      {audience === 'INVESTOR' ? 'ผลตอบแทนผู้สนับสนุน' : 'หัวหน้าสายงาน (Director)'}
                    </div>
                    <div className="text-[13px] font-extrabold text-slate-950 leading-snug">
                      {audience === 'INVESTOR'
                        ? 'ผู้สนับสนุนทุน & คลังพัก 2/3'
                        : 'รายได้ Director 3 ท่อ'}
                    </div>
                    <div className="text-[10px] text-slate-500 leading-relaxed">
                      {audience === 'INVESTOR'
                        ? 'คืนเงินต้นก่อนแบ่งกำไรสุทธิ พร้อมกุญแจอนุมัติ 3 ฝ่าย'
                        : 'ส่วนแบ่งงานรายวัน + กำกับโครงการ + IP เครื่องมือ 70%'}
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between pt-2.5 border-t border-red-100">
                    <span className="text-[18px] font-extrabold text-brand-red tabular-nums leading-none">
                      {audience === 'INVESTOR'
                        ? `${metrics.investorRoiPct.toFixed(1)}%`
                        : '70% IP'}
                    </span>
                    <span className="text-[11px] font-bold text-slate-900 tabular-nums">
                      {audience === 'INVESTOR'
                        ? fmtCompactThb(metrics.investorProjectProfit)
                        : `${fmtCompactThb(metrics.directorTotalMonthly)}/ด.`}
                    </span>
                  </div>
                </button>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveDetailId('node-omnibuild')}
                    style={{
                      borderColor: 'rgba(5, 150, 105, 0.24)',
                      background: 'linear-gradient(155deg, rgba(5,150,105,0.05) 0%, #FFFFFF 68%)',
                    }}
                    className="rounded-[20px] border p-3 text-left flex flex-col justify-between min-h-[94px] active:scale-[0.985] transition shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <div>
                      <div className="text-[11.5px] font-bold text-slate-950">OmniBuild 5D Pro</div>
                      <div className="text-[9.5px] text-slate-500">ต้นแบบ Director สาย 01</div>
                    </div>
                    <div className="flex items-baseline justify-between pt-1.5 border-t border-slate-100">
                      <span className="text-xs font-extrabold text-emerald-700">FLAGSHIP</span>
                      <span className="text-[10px] font-bold text-slate-800">BIM + BOQ</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveDetailId('node-magnet')}
                    style={{
                      borderColor: 'rgba(217, 119, 6, 0.24)',
                      background: 'linear-gradient(155deg, rgba(217,119,6,0.05) 0%, #FFFFFF 68%)',
                    }}
                    className="rounded-[20px] border p-3 text-left flex flex-col justify-between min-h-[94px] active:scale-[0.985] transition shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-2 h-2 rounded-full bg-amber-600" />
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <div>
                      <div className="text-[11.5px] font-bold text-slate-950">Digitron 13 & Suno</div>
                      <div className="text-[9.5px] text-slate-500">ประตูหน้าบ้าน + เสียงแบรนด์</div>
                    </div>
                    <div className="flex items-baseline justify-between pt-1.5 border-t border-slate-100">
                      <span className="text-xs font-extrabold text-amber-600">MAGNET</span>
                      <span className="text-[10px] font-bold text-slate-800">สายพิเศษ 13</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Compact Hairline Live Demo Strip: /boq Quote Checker */}
              <Link
                href="/boq"
                className="w-full rounded-[20px] bg-white border border-slate-900/10 hover:border-[#FF1A1A] px-3.5 py-2.5 flex items-center justify-between gap-2 transition"
              >
                <div className="min-w-0">
                  <div className="text-[9.5px] font-bold tracking-[0.12em] uppercase text-[#059669]">
                    ตัวอย่างจริง · บ้านรามอินทรา
                  </div>
                  <div className="text-[11.5px] font-bold text-slate-900 truncate">
                    ลองเช็กใบเสนอราคาช่าง 12 หมวด
                  </div>
                </div>
                <span className="w-6 h-6 rounded-full border border-slate-900/15 flex items-center justify-center text-slate-700 shrink-0">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </Link>

              {/* Vibrant Swiss Brand-Red Gateway to Formal Reports (Replaces Heavy Black Slab) */}
              <Link
                href="/docs"
                className="w-full rounded-2xl bg-brand-red hover:bg-red-600 text-white p-3.5 flex items-center justify-between transition shadow-[0_8px_22px_rgba(255,26,26,0.22)]"
              >
                <div>
                  <div className="text-xs font-bold">ศูนย์เอกสารทางการ (5 ฉบับแยกส่วน)</div>
                  <div className="text-[10px] text-red-100 mt-0.5">
                    Pitch Deck • Whitepaper • Director Charter • การเงิน • กฎหมาย
                  </div>
                </div>
                <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                  <ArrowUpRight className="w-4 h-4 text-white" />
                </span>
              </Link>
            </div>
          )}

          {activeTab === 'SIMULATOR' && (
            <PitchSimulatorTab
              audience={audience}
              sim={sim}
              metrics={metrics}
              onChangeSim={handlePatchSim}
              onOpenDetail={(id) => setActiveDetailId(id)}
            />
          )}

          {activeTab === 'VAULT' && (
            <PitchVaultTab
              sim={sim}
              metrics={metrics}
              onPatchSim={handlePatchSim}
              onOpenDetail={(id) => setActiveDetailId(id)}
            />
          )}

          {activeTab === 'PROOF' && (
            <PitchProofTab onOpenDetail={(id) => setActiveDetailId(id)} />
          )}
        </main>

        <BottomTabBar />
        <PitchDetailSheet item={activeDetail} onClose={() => setActiveDetailId(null)} />
      </div>
    </div>
  );
}
