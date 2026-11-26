'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { AudienceMode, OverviewVisualMode, SimState, ThreeStreamMetrics } from './types';
import { fmtCompactThb } from './data';

interface PitchSimulatorTabProps {
  audience: AudienceMode;
  sim: SimState;
  metrics: ThreeStreamMetrics;
  onChangeSim: (patch: Partial<SimState>) => void;
  onOpenDetail: (id: string) => void;
}

export function PitchSimulatorTab({
  audience,
  sim,
  metrics,
  onChangeSim,
  onOpenDetail,
}: PitchSimulatorTabProps) {
  const [visualMode, setVisualMode] = useState<OverviewVisualMode>('bar');
  const [selectedSlice, setSelectedSlice] = useState<string | null>(null);

  const slices = [
    { id: 'operator', name: 'ผู้ดำเนินการหลัก', pct: metrics.operatorSharePct, color: '#0F172A' },
    { id: 'investor', name: 'ผู้สนับสนุนทุน', pct: metrics.investorSharePct, color: '#FF1A1A' },
    { id: 'guarantor', name: 'ผู้ค้ำประกัน', pct: metrics.guarantorSharePct, color: '#475569' },
    { id: 'supplier', name: 'ซัพพลายเออร์เครดิต', pct: metrics.supplierSharePct, color: '#94A3B8' },
    { id: 'system', name: 'ระบบ + Director + UBS', pct: metrics.systemUbsSharePct, color: '#CBD5E1' },
  ].filter((x) => x.pct > 0);

  const activeSlice = slices.find((s) => s.id === selectedSlice) || null;
  const radius = 64;
  const circ = 2 * Math.PI * radius;

  return (
    <div className="space-y-3">
      {/* Live Key KPI Strip */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-slate-950 text-white p-3.5">
          <div className="text-[10px] text-slate-400">
            {audience === 'INVESTOR' ? 'ผลตอบแทนทุน / รอบโครงการ' : 'รายได้ Director รวม / เดือน'}
          </div>
          <div className="text-lg font-extrabold tabular-nums mt-0.5 text-white">
            {audience === 'INVESTOR'
              ? `${metrics.investorRoiPct.toFixed(1)}%`
              : fmtCompactThb(metrics.directorTotalMonthly)}
          </div>
          <div className="text-[10px] text-red-300 mt-0.5 tabular-nums">
            {audience === 'INVESTOR'
              ? `กำไร ${fmtCompactThb(metrics.investorProjectProfit)} จากทุน ${fmtCompactThb(metrics.investorCashNeeded)}`
              : `3 ท่อ: งานรายวัน + โครงการ + IP เครื่องมือ`}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-900 p-3.5">
          <div className="text-[10px] text-slate-500">กองทุนสวัสดิการ UBS / เดือน</div>
          <div className="text-lg font-extrabold tabular-nums mt-0.5 text-brand-red">
            {fmtCompactThb(metrics.ubsTotalMonthly)}
          </div>
          <div className="text-[10px] text-slate-600 mt-0.5">ล็อกสัดส่วนสวัสดิการอัตโนมัติ</div>
        </div>
      </div>

      {/* 3-Mode Swiss Visual Switcher */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-950">สัดส่วนกำไรโครงการ (ชั้น 2)</span>
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
            {(['bar', 'bento', 'donut'] as OverviewVisualMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setVisualMode(mode)}
                className={`px-2 py-1 rounded-md text-[10px] font-semibold transition ${
                  visualMode === mode
                    ? 'bg-slate-950 text-white'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {mode === 'bar' ? 'แถบเดียว' : mode === 'bento' ? 'Bento' : 'วงแหวน'}
              </button>
            ))}
          </div>
        </div>

        {visualMode === 'bar' && (
          <div className="space-y-2.5">
            <div className="w-full h-3.5 rounded-full overflow-hidden flex gap-[2px] bg-slate-100 p-[2px]">
              {slices.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSlice(selectedSlice === s.id ? null : s.id)}
                  style={{ width: `${s.pct}%`, backgroundColor: s.color }}
                  className="h-full first:rounded-l-full last:rounded-r-full transition-opacity"
                  title={`${s.name} ${s.pct}%`}
                />
              ))}
            </div>
            <div className="divide-y divide-slate-100">
              {slices.map((s) => (
                <div key={s.id} className="py-1.5 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                    <span className="text-slate-800 font-medium truncate">{s.name}</span>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums shrink-0">
                    <span className="font-bold text-slate-950">{s.pct}%</span>
                    <span className="text-slate-500 w-16 text-right">
                      {fmtCompactThb(metrics.projectNetProfit * (s.pct / 100))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {visualMode === 'bento' && (
          <div className="grid grid-cols-2 gap-2">
            {slices.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className="text-xs font-extrabold text-slate-950 tabular-nums">{s.pct}%</span>
                </div>
                <div className="mt-2">
                  <div className="text-[10.5px] font-semibold text-slate-800 truncate">{s.name}</div>
                  <div className="text-[11px] font-bold text-brand-red tabular-nums">
                    {fmtCompactThb(metrics.projectNetProfit * (s.pct / 100))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {visualMode === 'donut' && (
          <div className="flex items-center gap-4">
            <div className="relative w-[144px] h-[144px] shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 160 160" className="w-full h-full">
                {slices.reduce(
                  (acc, s) => {
                    const segLen = Math.max(2, (s.pct / 100) * circ - 3);
                    const offset = -(acc.cum / 100) * circ;
                    acc.cum += s.pct;
                    acc.els.push(
                      <circle
                        key={s.id}
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="none"
                        stroke={s.color}
                        strokeWidth={selectedSlice === s.id ? 20 : 15}
                        strokeDasharray={`${segLen} ${circ}`}
                        strokeDashoffset={offset}
                        transform="rotate(-90 80 80)"
                        className="cursor-pointer transition-all"
                        onClick={() => setSelectedSlice(selectedSlice === s.id ? null : s.id)}
                      />
                    );
                    return acc;
                  },
                  { cum: 0, els: [] as React.ReactNode[] }
                ).els}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
                <span className="text-[9px] text-slate-500">
                  {activeSlice ? activeSlice.name : 'กำไรสุทธิ'}
                </span>
                <span className="text-xs font-extrabold text-slate-950 tabular-nums">
                  {activeSlice
                    ? `${activeSlice.pct}%`
                    : fmtCompactThb(metrics.projectNetProfit)}
                </span>
              </div>
            </div>
            <div className="flex-1 space-y-1">
              {slices.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSlice(s.id)}
                  className={`w-full px-2 py-1 rounded-lg flex items-center justify-between text-[10.5px] transition ${
                    selectedSlice === s.id ? 'bg-slate-950 text-white' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="truncate">{s.name}</span>
                  <span className="font-bold tabular-nums">{s.pct}%</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sliders Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-950 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-brand-red" />
            ปรับสมมติฐาน 3 ท่อรายได้สด
          </span>
          <button
            type="button"
            onClick={() => onOpenDetail('node-director')}
            className="text-[10.5px] font-semibold text-brand-red"
          >
            กติกา Director ›
          </button>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-slate-600">ท่อ 1: งานแก้ปัญหาทั่วไป / เดือน</span>
            <span className="font-bold text-slate-950 tabular-nums">{sim.monthlyBounties} งาน</span>
          </div>
          <input
            type="range"
            min={20}
            max={500}
            step={10}
            value={sim.monthlyBounties}
            onChange={(e) => onChangeSim({ monthlyBounties: Number(e.target.value) })}
            className="w-full accent-[#FF1A1A]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-slate-600">ท่อ 2: มูลค่าโครงการตัวอย่าง</span>
            <span className="font-bold text-slate-950 tabular-nums">
              {fmtCompactThb(sim.projectContractThb)}
            </span>
          </div>
          <input
            type="range"
            min={1000000}
            max={25000000}
            step={500000}
            value={sim.projectContractThb}
            onChange={(e) => onChangeSim({ projectContractThb: Number(e.target.value) })}
            className="w-full accent-[#FF1A1A]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-slate-600">ท่อ 3: สมาชิกปลั๊กอินในสายงาน</span>
            <span className="font-bold text-slate-950 tabular-nums">{sim.toolSubscribers} คน</span>
          </div>
          <input
            type="range"
            min={50}
            max={2000}
            step={50}
            value={sim.toolSubscribers}
            onChange={(e) => onChangeSim({ toolSubscribers: Number(e.target.value) })}
            className="w-full accent-[#FF1A1A]"
          />
        </div>

        {/* Deal Condition Switches */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onChangeSim({ supplierCredit: !sim.supplierCredit })}
            className={`py-2 px-2.5 rounded-xl border text-[10.5px] font-semibold transition ${
              sim.supplierCredit
                ? 'bg-slate-950 text-white border-slate-950'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            เครดิตโรงงาน: {sim.supplierCredit ? 'เปิด' : 'ปิด'}
          </button>
          <button
            type="button"
            onClick={() => onChangeSim({ hasGuarantor: !sim.hasGuarantor })}
            className={`py-2 px-2.5 rounded-xl border text-[10.5px] font-semibold transition ${
              sim.hasGuarantor
                ? 'bg-slate-950 text-white border-slate-950'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            ผู้ค้ำประกัน: {sim.hasGuarantor ? 'มี' : 'ไม่มี'}
          </button>
        </div>
      </div>

      <Link
        href="/docs?doc=financial"
        className="w-full py-2.5 px-4 rounded-xl border border-slate-900 bg-white hover:bg-slate-50 text-slate-950 text-xs font-bold flex items-center justify-between transition"
      >
        <span>เปิดตารางและสูตรการเงินฉบับทางการ (Financial Model)</span>
        <ArrowUpRight className="w-4 h-4 text-brand-red" />
      </Link>
    </div>
  );
}
