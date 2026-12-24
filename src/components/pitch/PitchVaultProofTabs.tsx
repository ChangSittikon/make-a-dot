'use client';

import React from 'react';
import { SimState, ThreeStreamMetrics, ValueRailId } from './types';
import { PROOF_ITEMS, VALUE_RAILS, fmtCompactThb } from './data';
import { PitchLiveBoqProofCard } from './PitchLiveBoqProofCard';

interface PitchVaultTabProps {
  sim: SimState;
  metrics: ThreeStreamMetrics;
  onPatchSim: (patch: Partial<SimState>) => void;
  onOpenDetail: (id: string) => void;
}

export function PitchVaultTab({
  sim,
  metrics,
  onPatchSim,
  onOpenDetail,
}: PitchVaultTabProps) {
  const railMeta = VALUE_RAILS[sim.valueRail];

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-white border border-red-200/80 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-slate-950">
            เลือกช่องทางมูลค่า (4 Value Rails)
          </span>
          <button
            type="button"
            onClick={() => onOpenDetail('node-vault')}
            className="text-[10.5px] font-bold text-brand-red"
          >
            กลไก 2/3 ›
          </button>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto scrollable-content pb-0.5">
          {(Object.keys(VALUE_RAILS) as ValueRailId[]).map((rId) => (
            <button
              key={rId}
              type="button"
              onClick={() => onPatchSim({ valueRail: rId })}
              className={`px-3 py-1.5 rounded-lg text-[10.5px] font-bold whitespace-nowrap transition border ${
                sim.valueRail === rId
                  ? 'bg-brand-red text-white border-brand-red'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-red-200 hover:text-brand-red'
              }`}
            >
              {VALUE_RAILS[rId].label}
            </button>
          ))}
        </div>
        <div className="pt-3 border-t border-slate-900/[0.07] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-slate-950">{railMeta.title}</div>
            <span className="text-[10px] font-bold text-[#0284C7] shrink-0">{railMeta.badge}</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">{railMeta.rule}</p>
          {(railMeta.cap || railMeta.proofReq) && (
            <div className="pt-1.5 border-t border-slate-900/[0.05] flex flex-col gap-0.5 text-[10.5px] text-slate-700">
              {railMeta.cap && <div><span className="font-bold text-slate-900">เพดานความเสี่ยง:</span> {railMeta.cap}</div>}
              {railMeta.proofReq && <div><span className="font-bold text-slate-900">หลักฐานบัญชี/ตรวจรับ:</span> {railMeta.proofReq}</div>}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-900/10 divide-y divide-slate-900/[0.07]">
        {[
          { step: '01', title: 'วางทุนและ Fee Deposit / หลักทรัพย์เข้าคลัง 2/3', val: fmtCompactThb(metrics.investorCashNeeded) },
          { step: '02', title: 'จ่ายตรงต้นทุนชั้น 1 (BOQ + งบคุมงาน)', val: fmtCompactThb(metrics.projectTotalCost) },
          { step: '03', title: 'ตรวจรับงาน 2 ใน 3 กุญแจ -> ปลดกำไรชั้น 2', val: fmtCompactThb(metrics.projectNetProfit) },
          {
            step: '04',
            title: 'จัดสรร Director 3% + ลูกขุนอิสระ 2% + กองทุน UBS 10%',
            val: `${fmtCompactThb(metrics.directorProjectGovFee)} / ${fmtCompactThb(metrics.juryPoolFee)} / ${fmtCompactThb(metrics.ubsProjectFund)}`,
          },
        ].map((s) => (
          <div key={s.step} className="px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-[11px] font-black text-brand-red tabular-nums shrink-0">
                {s.step}
              </span>
              <span className="text-[11.5px] font-semibold text-slate-800 truncate">{s.title}</span>
            </div>
            <span className="text-[11px] font-extrabold text-slate-900 tabular-nums shrink-0">
              {s.val}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PitchProofTab({ onOpenDetail }: { onOpenDetail: (id: string) => void }) {
  return (
    <div className="space-y-2.5">
      <PitchLiveBoqProofCard />

      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-900/[0.07]">
          <span className="text-[10px] font-extrabold tracking-[0.12em] uppercase text-slate-500">
            Sandbox Seed vs. 90-Day KPIs & 2-Stage Capital
          </span>
          <span className="text-[10px] font-bold text-[#059669]">100% Founder Stage 1</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
          <div>
            <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500">Sandbox Seed Data</div>
            <div className="font-extrabold text-slate-900 tabular-nums mt-0.5">43 งานจำลอง / 12.51 ลบ.</div>
            <div className="text-slate-500 mt-0.5">ใช้สาธิตระบบบนเครื่องพัฒนา</div>
          </div>
          <div>
            <div className="text-[9.5px] font-bold uppercase tracking-wider text-brand-red">90-Day Closed Beta KPIs</div>
            <div className="font-extrabold text-slate-900 tabular-nums mt-0.5">10-15 ดีลจริง (1.5-3.0 ลบ.)</div>
            <div className="text-slate-500 mt-0.5">&gt;=300 Leads / &gt;=30 BOQ / Ret. 25-30%</div>
          </div>
          <div>
            <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#0284C7]">2-Stage Capital Stack</div>
            <div className="font-extrabold text-slate-900 tabular-nums mt-0.5">DEPA/NIA 0.5-1.5 ลบ.</div>
            <div className="text-slate-500 mt-0.5">ตามด้วย Pre-Seed Dilution &lt;= 10%</div>
          </div>
        </div>
      </div>

      {PROOF_ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onOpenDetail(item.detailId)}
          className="w-full rounded-2xl bg-white border border-slate-200 hover:border-slate-950 p-3.5 text-left space-y-1.5 transition"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold tracking-wider text-brand-red">
              {item.code} {'//'} {item.stage}
            </span>
            <span className="text-[11px] font-bold text-slate-950 tabular-nums">{item.metric}</span>
          </div>
          <div className="text-xs font-extrabold text-slate-950">{item.name}</div>
          <div className="text-[10.5px] text-slate-500">{item.industryTag}</div>
          <p className="text-[11px] text-slate-700 leading-relaxed">{item.summary}</p>
        </button>
      ))}
    </div>
  );
}
