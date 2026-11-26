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

interface SliceItem {
  id: string;
  name: string;
  sub: string;
  pct: number;
  color: string;
  detailId: string;
}

export function PitchSimulatorTab({
  audience,
  sim,
  metrics,
  onChangeSim,
  onOpenDetail,
}: PitchSimulatorTabProps) {
  const [visualMode, setVisualMode] = useState<OverviewVisualMode>('bento');
  const [selectedSlice, setSelectedSlice] = useState<string | null>(null);

  const slices: SliceItem[] = [
    {
      id: 'operator',
      name: 'ผู้ดำเนินการหลัก',
      sub: 'แยกงบคุมงานชั้น 1 แล้ว',
      pct: metrics.operatorSharePct,
      color: '#0284C7',
      detailId: 'node-makeadot',
    },
    {
      id: 'system',
      name: 'ระบบ & สวัสดิการ',
      sub: 'Director • ระบบ • กองทุน UBS',
      pct: metrics.systemUbsSharePct,
      color: '#475569',
      detailId: 'node-director',
    },
    {
      id: 'investor',
      name: 'ผู้สนับสนุนทุน',
      sub: 'คืนเงินต้นก่อนแบ่งกำไร',
      pct: metrics.investorSharePct,
      color: '#059669',
      detailId: 'node-vault',
    },
    {
      id: 'supplier',
      name: 'ซัพพลายเออร์ / โรงงาน',
      sub: 'สินค้า + โบนัสเครดิต',
      pct: metrics.supplierSharePct,
      color: '#7C3AED',
      detailId: 'node-vault',
    },
    {
      id: 'guarantor',
      name: 'ผู้ค้ำประกันหลักทรัพย์',
      sub: 'หลักประกันความเสี่ยง',
      pct: metrics.guarantorSharePct,
      color: '#D97706',
      detailId: 'node-vault',
    },
  ].filter((x) => x.pct > 0);

  const activeSlice = slices.find((s) => s.id === selectedSlice) || null;
  const radius = 64;
  const circ = 2 * Math.PI * radius;

  const renderBentoCard = (s: SliceItem, tall = false) => {
    const amt = metrics.projectNetProfit * (s.pct / 100);
    return (
      <button
        key={s.id}
        type="button"
        onClick={() => onOpenDetail(s.detailId)}
        style={{
          borderColor: `${s.color}42`,
          background: `linear-gradient(155deg, ${s.color}10 0%, #FFFFFF 66%)`,
        }}
        className={`rounded-[20px] border p-3.5 text-left flex flex-col justify-between transition active:scale-[0.985] hover:shadow-xs ${
          tall ? 'min-h-[188px] h-full' : 'min-h-[90px]'
        }`}
      >
        <div className="flex items-start justify-between gap-1.5">
          <span className="w-2 h-2 rounded-full mt-0.5 shrink-0" style={{ backgroundColor: s.color }} />
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </div>

        <div className="my-2">
          <div className="text-[11.5px] font-bold text-slate-950 leading-snug">{s.name}</div>
          <div className="text-[9.5px] text-slate-500 mt-0.5 leading-snug">{s.sub}</div>
        </div>

        <div className="flex items-baseline justify-between gap-1 pt-2 border-t border-slate-900/[0.06]">
          <span className="text-[16px] font-extrabold tabular-nums leading-none" style={{ color: s.color }}>
            {s.pct}%
          </span>
          <span className="text-[11px] font-bold text-slate-900 tabular-nums whitespace-nowrap">
            {fmtCompactThb(amt)}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-3">
      {/* 3-Mode Visual Switcher */}
      <div className="p-1 rounded-xl bg-slate-200/70 border border-slate-200 grid grid-cols-3 gap-1">
        {(
          [
            { id: 'bar', label: 'แบบที่ 1: แถบเดียว' },
            { id: 'bento', label: 'แบบที่ 2: Bento' },
            { id: 'donut', label: 'แบบที่ 3: วงแหวน' },
          ] as { id: OverviewVisualMode; label: string }[]
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setVisualMode(m.id)}
            className={`py-1.5 px-1.5 rounded-lg text-[10.5px] font-bold transition whitespace-nowrap ${
              visualMode === m.id
                ? 'bg-white text-slate-950 shadow-2xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* MODE 2 (DEFAULT): ASYMMETRIC PROPORTIONAL NEW SWISS BENTO */}
      {visualMode === 'bento' && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {slices.slice(0, 2).map((s) => renderBentoCard(s, false))}
          </div>
          {slices.length === 5 && (
            <div className="grid grid-cols-[1.05fr_1fr] gap-2">
              {renderBentoCard(slices[2], true)}
              <div className="flex flex-col gap-2">
                {renderBentoCard(slices[3], false)}
                {renderBentoCard(slices[4], false)}
              </div>
            </div>
          )}
          {slices.length > 2 && slices.length !== 5 && (
            <div className="grid grid-cols-2 gap-2">
              {slices.slice(2).map((s) => renderBentoCard(s, false))}
            </div>
          )}
        </div>
      )}

      {/* MODE 1: SINGLE SEGMENTED BAR */}
      {visualMode === 'bar' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-3">
          <div className="flex justify-between text-[11px]">
            <span className="font-bold text-slate-700">สัดส่วนแบ่งกำไรสุทธิ (ชั้น 2)</span>
            <span className="font-extrabold text-emerald-700 tabular-nums">
              100% • {fmtCompactThb(metrics.projectNetProfit)}
            </span>
          </div>
          <div className="w-full h-3.5 rounded-full overflow-hidden flex gap-[2px] bg-slate-100 p-[2px]">
            {slices.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSlice(selectedSlice === s.id ? null : s.id)}
                style={{ width: `${s.pct}%`, backgroundColor: s.color }}
                className="h-full first:rounded-l-full last:rounded-r-full transition-opacity"
              />
            ))}
          </div>
          <div className="divide-y divide-slate-100">
            {slices.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onOpenDetail(s.detailId)}
                className="w-full py-2 flex items-center justify-between text-[11px] hover:bg-slate-50 px-1 rounded-lg transition"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                  <span className="font-semibold text-slate-900 truncate">{s.name}</span>
                </div>
                <div className="flex items-center gap-2 tabular-nums shrink-0">
                  <span className="font-bold" style={{ color: s.color }}>{s.pct}%</span>
                  <span className="text-slate-600 w-16 text-right">
                    {fmtCompactThb(metrics.projectNetProfit * (s.pct / 100))}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODE 3: INTERACTIVE DONUT RING */}
      {visualMode === 'donut' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-4">
          <div className="relative w-[144px] h-[144px] shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 160 160" className="w-full h-full">
              {slices.reduce(
                (acc, s) => {
                  const segLen = Math.max(2, (s.pct / 100) * circ - 4);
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
                      strokeLinecap="round"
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
              <span className="text-[9px] text-slate-500 truncate max-w-full">
                {activeSlice ? activeSlice.name : 'กำไรสุทธิ'}
              </span>
              <span className="text-xs font-extrabold text-slate-950 tabular-nums">
                {activeSlice ? `${activeSlice.pct}%` : fmtCompactThb(metrics.projectNetProfit)}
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

      {/* Sliders Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-950 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-brand-red" />
            ปรับสมมติฐาน 3 ท่อรายได้สด ({audience === 'INVESTOR' ? 'ทุน' : 'Director'})
          </span>
          <span className="text-[10.5px] font-bold text-emerald-700 tabular-nums">
            {audience === 'INVESTOR'
              ? `ROI ${metrics.investorRoiPct.toFixed(1)}%`
              : `${fmtCompactThb(metrics.directorTotalMonthly)}/ด.`}
          </span>
        </div>

        {[
          {
            label: 'ท่อ 1: งานแก้ปัญหาทั่วไป / เดือน',
            valText: `${sim.monthlyBounties} งาน`,
            min: 20,
            max: 500,
            step: 10,
            value: sim.monthlyBounties,
            onChange: (v: number) => onChangeSim({ monthlyBounties: v }),
          },
          {
            label: 'ท่อ 2: มูลค่าโครงการตัวอย่าง',
            valText: fmtCompactThb(sim.projectContractThb),
            min: 1000000,
            max: 25000000,
            step: 500000,
            value: sim.projectContractThb,
            onChange: (v: number) => onChangeSim({ projectContractThb: v }),
          },
          {
            label: 'ท่อ 3: สมาชิกปลั๊กอินในสายงาน',
            valText: `${sim.toolSubscribers} คน`,
            min: 50,
            max: 2000,
            step: 50,
            value: sim.toolSubscribers,
            onChange: (v: number) => onChangeSim({ toolSubscribers: v }),
          },
        ].map((sl) => (
          <div key={sl.label} className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600">{sl.label}</span>
              <span className="font-bold text-slate-950 tabular-nums">{sl.valText}</span>
            </div>
            <input
              type="range"
              min={sl.min}
              max={sl.max}
              step={sl.step}
              value={sl.value}
              onChange={(e) => sl.onChange(Number(e.target.value))}
              className="w-full accent-[#FF1A1A]"
            />
          </div>
        ))}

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
