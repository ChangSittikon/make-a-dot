'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { EscrowPlanPreview, RailPolicySpec } from '@/lib/boq/types';
import { fmtThbExact, fmtThbInt } from './useLiveBoqData';

interface BillingAdjustmentsPanelProps {
  expanded: boolean;
  onToggle: () => void;
  billingThb: number;
  onBillingChange: (val: number) => void;
  advancePct: number;
  onAdvancePctChange: (val: number) => void;
  retentionPct: number;
  onRetentionPctChange: (val: number) => void;
  includeVat: boolean;
  onIncludeVatChange: (val: boolean) => void;
  includeWht: boolean;
  onIncludeWhtChange: (val: boolean) => void;
  advanceDeduction: number;
  retentionDeduction: number;
  vatAmount: number;
  whtAmount: number;
  activeRailPolicy: RailPolicySpec;
  activePlan: EscrowPlanPreview | null;
}

export const BillingAdjustmentsPanel: React.FC<BillingAdjustmentsPanelProps> = ({
  expanded,
  onToggle,
  billingThb,
  onBillingChange,
  advancePct,
  onAdvancePctChange,
  retentionPct,
  onRetentionPctChange,
  includeVat,
  onIncludeVatChange,
  includeWht,
  onIncludeWhtChange,
  advanceDeduction,
  retentionDeduction,
  vatAmount,
  whtAmount,
  activeRailPolicy,
  activePlan,
}) => (
  <div className="border-t border-slate-900/[0.07]">
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onToggle}
      className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB] transition-colors"
    >
      <span className="text-xs font-bold text-[#0F172A]">
        ปรับตัวเลข ดูภาษี และเงื่อนไขช่องทาง
      </span>
      <ChevronDown
        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
          expanded ? 'rotate-180 text-[#FF1A1A]' : ''
        }`}
      />
    </button>

    {expanded && (
      <div className="px-4 pb-4 pt-3 bg-[#FAFAFB] border-t border-slate-900/[0.07] space-y-3 text-xs">
        <div className="space-y-2.5">
          <div>
            <label htmlFor="billing-amount" className="text-[10.5px] text-slate-600 block mb-1">
              ยอดวางบิลงวดนี้ (บาท)
            </label>
            <input
              id="billing-amount"
              type="number"
              min={0}
              value={billingThb}
              onChange={(e) => onBillingChange(Math.max(0, Number(e.target.value) || 0))}
              className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-white font-mono font-bold text-[#0F172A] tabular-nums focus:border-[#FF1A1A] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="advance-pct" className="text-[10.5px] text-slate-600 block mb-1">
                หักคืนล่วงหน้า (%)
              </label>
              <input
                id="advance-pct"
                type="number"
                min={0}
                max={30}
                value={advancePct}
                onChange={(e) =>
                  onAdvancePctChange(Math.max(0, Math.min(30, Number(e.target.value) || 0)))
                }
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-white font-mono font-bold text-[#0F172A] tabular-nums focus:border-[#FF1A1A] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="retention-pct" className="text-[10.5px] text-slate-600 block mb-1">
                หักประกันผลงาน (%)
              </label>
              <input
                id="retention-pct"
                type="number"
                min={0}
                max={10}
                value={retentionPct}
                onChange={(e) =>
                  onRetentionPctChange(Math.max(0, Math.min(10, Number(e.target.value) || 0)))
                }
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-white font-mono font-bold text-[#0F172A] tabular-nums focus:border-[#FF1A1A] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={includeVat}
              onChange={(e) => onIncludeVatChange(e.target.checked)}
              className="accent-[#FF1A1A]"
            />
            <span className="font-semibold text-[#0F172A]">บวก VAT 7%</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={includeWht}
              onChange={(e) => onIncludeWhtChange(e.target.checked)}
              className="accent-[#FF1A1A]"
            />
            <span className="font-semibold text-[#0F172A]">หัก ณ ที่จ่าย 3% (50 ทวิ)</span>
          </label>
        </div>

        <div className="divide-y divide-slate-900/[0.06] border-t border-slate-900/[0.06] tabular-nums text-[11.5px]">
          <div className="py-2 flex justify-between gap-2">
            <span className="text-slate-600">หักคืนเงินล่วงหน้า ({advancePct}%)</span>
            <span className="font-mono font-bold text-[#0F172A]">-฿{fmtThbExact(advanceDeduction * 100)}</span>
          </div>
          <div className="py-2 flex justify-between gap-2">
            <span className="text-slate-600">หักประกันผลงาน ({retentionPct}%)</span>
            <span className="font-mono font-bold text-[#FF1A1A]">-฿{fmtThbExact(retentionDeduction * 100)}</span>
          </div>
          <div className="py-2 flex justify-between gap-2">
            <span className="text-slate-600">VAT 7% / หัก ณ ที่จ่าย 3%</span>
            <span className="font-mono font-bold text-[#0F172A]">
              +฿{fmtThbExact(vatAmount * 100)} / -฿{fmtThbExact(whtAmount * 100)}
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-900/[0.06] space-y-1 text-[10.5px] text-slate-600">
          <div className="font-bold text-[#0F172A]">
            {activeRailPolicy.label}: {activeRailPolicy.shortCap}
          </div>
          <div>{activeRailPolicy.note}</div>
          {activePlan && (
            <div className="tabular-nums pt-0.5">
              กันสำรอง UBS 10%: ฿{fmtThbInt(activePlan.ubsShareSatang)} • Director 3%: ฿
              {fmtThbInt(activePlan.directorGovSatang)}
              {activePlan.fxBufferSatang > 0
                ? ` • กัน FX Buffer 2%: ฿${fmtThbInt(activePlan.fxBufferSatang)}`
                : ''}
            </div>
          )}
        </div>
      </div>
    )}
  </div>
);
