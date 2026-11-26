'use client';

import React from 'react';
import { SimState, ThreeStreamMetrics, ValueRailId } from './types';
import { PROOF_ITEMS, VALUE_RAILS, fmtCompactThb } from './data';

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
        <div className="rounded-xl bg-red-50/40 border border-red-100 p-3 space-y-1">
          <div className="text-xs font-bold text-slate-950">{railMeta.title}</div>
          <p className="text-[11px] text-slate-600 leading-relaxed">{railMeta.rule}</p>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
        {[
          { step: '01', title: 'วางทุนและหลักทรัพย์เข้าคลังพัก 2/3', val: fmtCompactThb(metrics.investorCashNeeded) },
          { step: '02', title: 'จ่ายตรงต้นทุนชั้น 1 (BOQ + งบคุมงาน)', val: fmtCompactThb(metrics.projectTotalCost) },
          { step: '03', title: 'ตรวจรับงาน 2 ใน 3 กุญแจ -> ปลดกำไรชั้น 2', val: fmtCompactThb(metrics.projectNetProfit) },
          { step: '04', title: 'จัดสรรส่วนแบ่ง Director + กองทุน UBS (10%)', val: fmtCompactThb(metrics.ubsProjectFund) },
        ].map((s) => (
          <div key={s.step} className="px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-6 h-6 rounded-full bg-red-50 border border-red-200 text-brand-red text-[10px] font-extrabold flex items-center justify-center shrink-0">
                {s.step}
              </span>
              <span className="text-[11.5px] font-semibold text-slate-800 truncate">{s.title}</span>
            </div>
            <span className="text-[11.5px] font-extrabold text-brand-red tabular-nums shrink-0">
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
      {PROOF_ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onOpenDetail(item.detailId)}
          className="w-full rounded-2xl bg-white border border-slate-200 hover:border-slate-950 p-3.5 text-left space-y-1.5 transition"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold tracking-wider text-brand-red">
              {item.code} // {item.stage}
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
