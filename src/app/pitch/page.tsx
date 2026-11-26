'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  FileText,
  Lock,
  Monitor,
  Smartphone,
  ShieldCheck,
  Cpu,
  Layers,
} from 'lucide-react';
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
    <div className="flex items-center justify-center min-h-screen bg-slate-100 font-prompt sm:py-6">
      <div
        className={`relative bg-[#F8FAFC] flex flex-col overflow-hidden shadow-2xl transition-all duration-300 ${
          viewMode === 'MOBILE'
            ? 'w-full h-dvh sm:w-[430px] sm:h-[900px] sm:rounded-[44px] sm:border-[12px] sm:border-slate-950'
            : 'w-full max-w-[960px] h-dvh sm:h-[880px] sm:rounded-3xl sm:border sm:border-slate-300'
        }`}
      >
        {/* Top Swiss Brand & Audience Bar */}
        <header className="shrink-0 bg-white border-b border-slate-200 pt-3.5 pb-2.5 space-y-2.5 z-20">
          <div className="px-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full bg-brand-red shrink-0"
                style={{ animation: 'breathe 3s cubic-bezier(0.32, 0.72, 0, 1) infinite' }}
              />
              <span className="text-xs font-extrabold tracking-tight text-slate-950 truncate">
                MAKE A DOT
              </span>
              <span className="px-2 py-0.5 rounded-full border border-slate-200 bg-slate-50 text-[9.5px] font-bold text-slate-600 whitespace-nowrap">
                INNOVATION HUB
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                href="/docs"
                className="h-7 px-2.5 rounded-full border border-slate-900 bg-white hover:bg-slate-950 hover:text-white text-slate-950 text-[10.5px] font-semibold flex items-center gap-1 transition whitespace-nowrap"
              >
                <FileText className="w-3 h-3" />
                <span>เอกสาร 5 ชุด</span>
              </Link>
              <button
                type="button"
                onClick={() => setViewMode((v) => (v === 'MOBILE' ? 'PC' : 'MOBILE'))}
                className="hidden sm:flex h-7 w-7 rounded-full border border-slate-200 bg-slate-50 hover:border-slate-900 items-center justify-center text-slate-700 transition"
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

          {/* Audience Switcher */}
          <div className="px-4">
            <div className="p-1 rounded-xl bg-slate-100 border border-slate-200 grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => setAudience('INVESTOR')}
                className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                  audience === 'INVESTOR'
                    ? 'bg-slate-950 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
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
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                มุมมอง Director 12+1 สายงาน
              </button>
            </div>
          </div>

          {/* 5-Slide Interactive Swiss Hero Carousel */}
          <PitchHeroCarousel
            audience={audience}
            metrics={metrics}
            onOpenDetail={(id) => setActiveDetailId(id)}
          />
        </header>

        {/* Sub-Navigation Pills */}
        <div className="shrink-0 bg-white border-b border-slate-200 px-4 py-2 grid grid-cols-4 gap-1">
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
              className={`py-1.5 rounded-lg text-[10.5px] font-bold transition whitespace-nowrap ${
                activeTab === t.id
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-50 text-slate-600 hover:text-slate-950 border border-slate-200/80'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Main Scrollable Viewport */}
        <main className="flex-1 overflow-y-auto scrollable-content px-4 py-3.5 space-y-3">
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-3">
              {/* Role-Specific Value Proposition Card */}
              <div className="rounded-2xl bg-white border border-slate-900 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-wider uppercase text-brand-red">
                    {audience === 'INVESTOR' ? 'INVESTOR THESIS' : 'DIRECTOR TIER 4 PROPOSITION'}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500">แตะการ์ดเพื่อลงลึก</span>
                </div>
                <h1 className="text-sm font-extrabold text-slate-950 leading-snug">
                  {audience === 'INVESTOR'
                    ? 'โครงสร้างพื้นฐานเศรษฐกิจ 3 ท่อ ที่ลดความเสี่ยงทิ้งงานด้วยคลังพักมูลค่า 2/3'
                    : 'เปลี่ยนความเชี่ยวชาญและเครดิตของคุณให้เป็นระบบนิเวศรายได้ 3 ท่อ โดยคงสิทธิ์ IP 70%'}
                </h1>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveDetailId(audience === 'INVESTOR' ? 'node-vault' : 'node-director')}
                    className="rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-950 p-2.5 text-left transition"
                  >
                    <div className="text-[10px] text-slate-500">
                      {audience === 'INVESTOR' ? 'ROI โครงการตัวอย่าง' : 'รายได้ Director / เดือน'}
                    </div>
                    <div className="text-sm font-extrabold text-brand-red tabular-nums mt-0.5">
                      {audience === 'INVESTOR'
                        ? `${metrics.investorRoiPct.toFixed(1)}%`
                        : fmtCompactThb(metrics.directorTotalMonthly)}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDetailId('node-openapp')}
                    className="rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-950 p-2.5 text-left transition"
                  >
                    <div className="text-[10px] text-slate-500">สถาปัตยกรรมขยายตัว</div>
                    <div className="text-sm font-extrabold text-slate-950 mt-0.5">Open Plugin + MCP</div>
                  </button>
                </div>
              </div>

              {/* Interactive Tap-to-Reveal Ecosystem Nodes */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'node-makeadot', label: '01 Make a Dot', sub: 'น้องดอท • บอร์ด • 12+1 หมวด', icon: Layers },
                  { id: 'node-bigboss', label: '02 BigBoss Factory', sub: 'บันไดคู่สร้าง AI & Plugin', icon: Cpu },
                  { id: 'node-omnibuild', label: '03 OmniBuild 01', sub: 'ต้นแบบ Director ก่อสร้างฯ', icon: ShieldCheck },
                  { id: 'node-magnet', label: '04 Digitron & Suno', sub: 'ประตูหน้าบ้าน + แบรนด์เสียง', icon: Lock },
                ].map((node) => {
                  const Icon = node.icon;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setActiveDetailId(node.id)}
                      className="rounded-2xl bg-white border border-slate-200 hover:border-slate-950 p-3 text-left flex flex-col justify-between min-h-[92px] transition group"
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="w-4 h-4 text-slate-950 group-hover:text-brand-red transition" />
                        <span className="w-5 h-5 rounded-full border border-slate-200 text-[11px] font-bold text-slate-500 group-hover:border-brand-red group-hover:text-brand-red flex items-center justify-center">
                          +
                        </span>
                      </div>
                      <div className="mt-2">
                        <div className="text-xs font-bold text-slate-950">{node.label}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">{node.sub}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Gateway to Formal Reports */}
              <Link
                href="/docs"
                className="w-full rounded-2xl bg-slate-950 hover:bg-slate-800 text-white p-3.5 flex items-center justify-between transition"
              >
                <div>
                  <div className="text-xs font-bold">ศูนย์เอกสารทางการ (5 ฉบับแยกส่วน)</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Pitch Deck • Whitepaper • Director Charter • การเงิน • กฎหมาย
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-brand-red shrink-0" />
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
