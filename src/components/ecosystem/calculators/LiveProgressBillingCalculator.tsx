'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowUpRight } from 'lucide-react';
import { RAIL_POLICIES, type EscrowPlanPreview, type EscrowRailKey } from '@/lib/boq/types';
import { BoqDocSelectorBar, BoqDocStateNotice } from './BoqDocSelectorBar';
import { BillingAdjustmentsPanel } from './BillingAdjustmentsPanel';
import {
  fmtThbExact,
  fmtThbInt,
  useLiveBoqDetail,
  useLiveBoqDocs,
} from './useLiveBoqData';

const SHORT_RAIL_LABEL: Record<EscrowRailKey, string> = {
  HYBRID_4_RAIL: 'ผสมผสาน',
  BANK_TRANSFER: 'เงินโอน',
  FIELD_CASH: 'เงินสด',
  USDT_SMART_VAULT: 'USDT',
  DOT_COIN: 'Dot Coin',
};

export const LiveProgressBillingCalculator: React.FC = () => {
  const { docs, selectedDoc, setSelectedDocId, loading, error, reload } =
    useLiveBoqDocs();
  const { detail, loading: detailLoading } = useLiveBoqDetail(selectedDoc?.id ?? null);

  const [rail, setRail] = useState<EscrowRailKey>('HYBRID_4_RAIL');
  const [previewByKey, setPreviewByKey] = useState<Record<string, EscrowPlanPreview>>({});
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<number>(1);
  const [customAmountThb, setCustomAmountThb] = useState<number | null>(null);
  const [advancePct, setAdvancePct] = useState<number>(10);
  const [retentionPct, setRetentionPct] = useState<number>(5);
  const [includeVat, setIncludeVat] = useState<boolean>(true);
  const [includeWht, setIncludeWht] = useState<boolean>(true);
  const [showAdjustments, setShowAdjustments] = useState<boolean>(false);

  if (loading || error || !selectedDoc) {
    return (
      <BoqDocStateNotice
        loading={loading}
        error={error}
        hasDoc={Boolean(selectedDoc)}
        onRetry={reload}
      />
    );
  }

  const cacheKey = `${selectedDoc.id}:${rail}`;
  const activePlan: EscrowPlanPreview | null =
    previewByKey[cacheKey] ?? detail?.defaultEscrowPlan ?? null;
  const activeRailPolicy = RAIL_POLICIES.find((p) => p.id === rail) ?? RAIL_POLICIES[0];

  const handleSelectRail = async (nextRail: EscrowRailKey) => {
    setRail(nextRail);
    setPreviewError(null);
    const nextKey = `${selectedDoc.id}:${nextRail}`;
    if (nextRail === 'HYBRID_4_RAIL' || previewByKey[nextKey]) return;

    setPreviewLoading(true);
    try {
      const res = await fetch(`/api/boq/${encodeURIComponent(selectedDoc.id)}/escrow-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod: nextRail, mode: 'PREVIEW' }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data.plan) {
        setPreviewError(data?.error || 'คำนวณแผนงวดเงินตามช่องทางไม่สำเร็จ');
      } else {
        setPreviewByKey((prev) => ({ ...prev, [nextKey]: data.plan as EscrowPlanPreview }));
      }
    } catch {
      setPreviewError('เชื่อมต่อข้อมูลแผนงวดเงินไม่ได้');
    } finally {
      setPreviewLoading(false);
    }
  };

  const milestones = activePlan?.milestones ?? [];
  const activeMilestone =
    milestones.find((m) => m.order === selectedOrder) ?? milestones[0] ?? null;
  const derivedMilestoneThb = activeMilestone
    ? Math.round((activeMilestone.amountSatang / 100) * 100) / 100
    : Math.round((selectedDoc.directCostSatang / 100) * 100) / 100;
  const billingThb = customAmountThb !== null ? Math.max(0, customAmountThb) : derivedMilestoneThb;

  const advanceDeduction = billingThb * (Math.max(0, Math.min(30, advancePct)) / 100);
  const retentionDeduction = billingThb * (Math.max(0, Math.min(10, retentionPct)) / 100);
  const netBeforeTax = Math.max(0, billingThb - advanceDeduction - retentionDeduction);
  const vatAmount = includeVat ? netBeforeTax * 0.07 : 0;
  const whtAmount = includeWht ? netBeforeTax * 0.03 : 0;
  const netPayable = netBeforeTax + vatAmount - whtAmount;

  return (
    <div className="rounded-[22px] bg-white border border-slate-900/10 overflow-hidden">
      <BoqDocSelectorBar
        docs={docs}
        selectedDoc={selectedDoc}
        onSelect={(id) => {
          setSelectedDocId(id);
          setSelectedOrder(1);
          setCustomAmountThb(null);
          setRail('HYBRID_4_RAIL');
          setPreviewError(null);
        }}
      />

      <div className="p-4 border-b border-slate-900/[0.07] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="progress-milestone-select" className="text-xs font-bold text-[#0F172A]">
            เลือกงวดงาน
          </label>
          <span className="text-[10.5px] text-slate-500">
            {detailLoading || previewLoading ? 'กำลังดึงงวด...' : `${milestones.length} งวด`}
          </span>
        </div>
        <select
          id="progress-milestone-select"
          value={activeMilestone?.order ?? 1}
          onChange={(e) => {
            setSelectedOrder(Number(e.target.value));
            setCustomAmountThb(null);
          }}
          className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-white text-xs font-bold text-[#0F172A] focus:border-[#FF1A1A] focus:outline-none"
        >
          {milestones.map((m) => (
            <option key={m.order} value={m.order}>
              {m.title} — ฿{fmtThbInt(m.amountSatang)}
            </option>
          ))}
        </select>

        {activeMilestone?.capWarning && (
          <div className="flex items-start gap-1.5 text-[11px] font-semibold text-[#D97706] leading-snug">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{activeMilestone.capWarning}</span>
          </div>
        )}
        {previewError && (
          <div className="text-[11px] font-semibold text-[#FF1A1A]">{previewError}</div>
        )}
      </div>

      <div className="px-4 pt-2 pb-1 border-b border-slate-900/[0.07] flex flex-wrap gap-x-3.5 gap-y-0.5">
        {RAIL_POLICIES.map((p) => {
          const isActive = rail === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectRail(p.id)}
              className={`min-h-[38px] pb-1.5 text-[11.5px] border-b-2 transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-[#FF1A1A] font-extrabold text-[#0F172A]'
                  : 'border-transparent font-medium text-slate-500 hover:text-[#0F172A]'
              }`}
            >
              {SHORT_RAIL_LABEL[p.id]}
            </button>
          );
        })}
      </div>

      <div className="p-4 space-y-1.5">
        <span className="text-[10px] font-semibold text-slate-500 block">
          ยอดจ่ายสุทธิงวดนี้
        </span>
        <div className="text-[32px] font-black leading-[0.9] tracking-[-0.04em] text-[#059669] tabular-nums break-words">
          ฿{fmtThbExact(netPayable * 100)}
        </div>
        <p className="text-[11px] text-slate-500 tabular-nums">
          หักล่วงหน้า {advancePct}% · หักประกัน {retentionPct}%
          {includeVat ? ' · รวม VAT 7%' : ''}
          {includeWht ? ' · หัก ณ ที่จ่าย 3%' : ''}
        </p>
      </div>

      <BillingAdjustmentsPanel
        expanded={showAdjustments}
        onToggle={() => setShowAdjustments((prev) => !prev)}
        billingThb={billingThb}
        onBillingChange={(val) => setCustomAmountThb(val)}
        advancePct={advancePct}
        onAdvancePctChange={setAdvancePct}
        retentionPct={retentionPct}
        onRetentionPctChange={setRetentionPct}
        includeVat={includeVat}
        onIncludeVatChange={setIncludeVat}
        includeWht={includeWht}
        onIncludeWhtChange={setIncludeWht}
        advanceDeduction={advanceDeduction}
        retentionDeduction={retentionDeduction}
        vatAmount={vatAmount}
        whtAmount={whtAmount}
        activeRailPolicy={activeRailPolicy}
        activePlan={activePlan}
      />

      {selectedDoc.projectId && (
        <div className="px-4 py-3 bg-white border-t border-slate-900/[0.07] flex justify-end">
          <Link
            href={`/project/${selectedDoc.projectId}`}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-900/15 bg-white hover:border-[#FF1A1A] text-[#0F172A] text-[11.5px] font-bold inline-flex items-center gap-1 transition-colors"
          >
            <span>ดูโครงการจริง</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#FF1A1A]" />
          </Link>
        </div>
      )}
    </div>
  );
};
