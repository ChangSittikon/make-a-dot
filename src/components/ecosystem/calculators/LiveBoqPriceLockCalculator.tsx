'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import {
  BoqDocSelectorBar,
  BoqDocStateNotice,
} from './BoqDocSelectorBar';
import {
  confidenceMeta,
  fmtThbExact,
  fmtThbInt,
  useLiveBoqDetail,
  useLiveBoqDocs,
} from './useLiveBoqData';

const INITIAL_VISIBLE_DIVISIONS = 4;

export const LiveBoqPriceLockCalculator: React.FC = () => {
  const { docs, selectedDoc, setSelectedDocId, loading, error, reload } =
    useLiveBoqDocs();
  const { detail, loading: detailLoading } = useLiveBoqDetail(selectedDoc?.id ?? null);
  const [supplyMode, setSupplyMode] = useState<'owner' | 'turnkey'>('owner');
  const [expandedDiv, setExpandedDiv] = useState<string | null>(null);
  const [showAllDivisions, setShowAllDivisions] = useState<boolean>(false);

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

  const divisions = (detail?.byDivision ?? selectedDoc.byDivision).filter(
    (d) => d.lineCount > 0 || d.benchmarkSatang > 0
  );
  const visibleDivisions = showAllDivisions
    ? divisions
    : divisions.slice(0, INITIAL_VISIBLE_DIVISIONS);
  const hiddenCount = Math.max(0, divisions.length - INITIAL_VISIBLE_DIVISIONS);

  const matPct =
    selectedDoc.directCostSatang > 0
      ? (selectedDoc.materialTotalSatang / selectedDoc.directCostSatang) * 100
      : 0;
  const labPct =
    selectedDoc.directCostSatang > 0
      ? (selectedDoc.laborTotalSatang / selectedDoc.directCostSatang) * 100
      : 0;
  const totalEstimateCount = divisions.reduce((s, d) => s + d.estimateLineCount, 0);

  const handleToggleDivision = (code: string) => {
    setExpandedDiv((prev) => (prev === code ? null : code));
  };

  return (
    <div className="rounded-[22px] bg-white border border-slate-900/10 overflow-hidden">
      <BoqDocSelectorBar
        docs={docs}
        selectedDoc={selectedDoc}
        onSelect={(id) => {
          setSelectedDocId(id);
          setExpandedDiv(null);
          setShowAllDivisions(false);
        }}
      />

      {/* Supply Mode Switcher (Hairline Underline) */}
      <div className="px-4 pt-2 border-b border-slate-900/[0.07] flex gap-5">
        <button
          type="button"
          onClick={() => setSupplyMode('owner')}
          className={`min-h-[40px] pb-2 text-xs border-b-2 transition-colors ${
            supplyMode === 'owner'
              ? 'border-[#FF1A1A] font-extrabold text-[#0F172A]'
              : 'border-transparent font-medium text-slate-500 hover:text-[#0F172A]'
          }`}
        >
          ซื้อของเองแยกแรง
        </button>
        <button
          type="button"
          onClick={() => setSupplyMode('turnkey')}
          className={`min-h-[40px] pb-2 text-xs border-b-2 transition-colors ${
            supplyMode === 'turnkey'
              ? 'border-[#FF1A1A] font-extrabold text-[#0F172A]'
              : 'border-transparent font-medium text-slate-500 hover:text-[#0F172A]'
          }`}
        >
          เหมาของพร้อมแรง
        </button>
      </div>

      {/* Real Split Summary */}
      <div className="p-4 border-b border-slate-900/[0.07] space-y-2.5">
        <div className="grid grid-cols-2 divide-x divide-slate-900/[0.07]">
          <div className="pr-3 min-w-0">
            <span className="text-[10px] font-semibold text-slate-500 block">
              ค่าของ ({matPct.toFixed(1)}%)
            </span>
            <div className="text-[18px] font-black tracking-[-0.03em] text-[#0F172A] tabular-nums mt-0.5 break-words">
              ฿{fmtThbExact(selectedDoc.materialTotalSatang)}
            </div>
          </div>
          <div className="pl-3 min-w-0">
            <span className="text-[10px] font-semibold text-slate-500 block">
              ค่าแรง ({labPct.toFixed(1)}%)
            </span>
            <div className="text-[18px] font-black tracking-[-0.03em] text-[#0284C7] tabular-nums mt-0.5 break-words">
              ฿{fmtThbExact(selectedDoc.laborTotalSatang)}
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-600 leading-relaxed">
          {supplyMode === 'owner'
            ? 'ซื้อวัสดุเองคุมสเปกได้ตรง แล้วแยกจ่ายค่าแรงช่างตามงวดจริง'
            : `ยอดของ+แรงรวม ฿${fmtThbExact(selectedDoc.directCostSatang)} (ยังไม่รวมค่าบริหารและภาษี) ควรระบุราคาวัสดุหลักและค่าปรับส่งช้าในสัญญา`}
        </p>

        {totalEstimateCount > 0 && (
          <p className="text-[10.5px] font-semibold text-[#D97706] tabular-nums">
            รอผู้เชี่ยวชาญตรวจยืนยันราคา {totalEstimateCount} จาก {selectedDoc.lineCount} รายการ
          </p>
        )}
      </div>

      {/* Hairline Division List (Top 4 first, expandable to all 12) */}
      <div className="divide-y divide-slate-900/[0.07]">
        {visibleDivisions.map((div) => {
          const isOpen = expandedDiv === div.divisionCode;
          const divLines =
            detail?.document.lines.filter(
              (l) => l.divisionCode.padStart(2, '0') === div.divisionCode
            ) ?? [];

          return (
            <div key={div.divisionCode}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => handleToggleDivision(div.divisionCode)}
                className="w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB] transition-colors"
              >
                <div className="min-w-0 flex items-center gap-2.5">
                  <span className="font-mono text-[10.5px] font-bold text-[#FF1A1A] tabular-nums shrink-0">
                    {div.divisionCode}
                  </span>
                  <span className="text-xs font-bold text-[#0F172A] truncate">
                    {div.nameTh}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs font-mono font-extrabold text-[#0F172A] tabular-nums">
                    ฿{fmtThbInt(div.benchmarkSatang)}
                  </span>
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-[#FF1A1A]" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="bg-[#FAFAFB] px-4 pb-3 pt-1 divide-y divide-slate-900/[0.06] text-[11px]">
                  <div className="py-2 flex items-center justify-between gap-2 text-[10.5px] text-slate-600 tabular-nums">
                    <span>
                      ของ ฿{fmtThbInt(div.materialTotalSatang)} · แรง ฿
                      {fmtThbInt(div.laborTotalSatang)}
                    </span>
                    {div.estimateLineCount > 0 && (
                      <span className="text-[#D97706] font-semibold">
                        รอตรวจ {div.estimateLineCount} แถว
                      </span>
                    )}
                  </div>
                  {detailLoading && (
                    <div className="py-2 text-slate-500">กำลังโหลดรายการย่อย...</div>
                  )}
                  {!detailLoading && divLines.length === 0 && (
                    <div className="py-2 text-slate-500">ไม่พบรายการย่อยในหมวดนี้</div>
                  )}
                  {divLines.map((line) => {
                    const conf = confidenceMeta(line.confidence);
                    return (
                      <div key={line.id} className="py-2 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0F172A] break-words">
                            {line.nameTh}
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5 tabular-nums break-words">
                            {line.lineId} • {line.qtyWithWaste.toLocaleString('th-TH')} {line.unit} (เผื่อเสีย{' '}
                            {line.wastePct}%) • แหล่ง: {line.materialSource}
                          </div>
                          <div className={`text-[10px] font-bold mt-0.5 ${conf.colorClass}`}>
                            {conf.label}
                          </div>
                        </div>
                        <span className="font-mono font-bold text-[#0F172A] tabular-nums shrink-0">
                          ฿{fmtThbExact(line.lineTotalSatang)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Expand All 12 Divisions Trigger */}
      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setShowAllDivisions((prev) => !prev)}
          className="w-full min-h-[44px] px-4 py-2.5 bg-[#FAFAFB] border-t border-slate-900/[0.07] text-xs font-bold text-[#0F172A] flex items-center justify-center gap-1.5 hover:text-[#FF1A1A] transition-colors"
        >
          <span>
            {showAllDivisions
              ? 'ย่อเหลือ 4 หมวดแรก'
              : `ดูครบทั้ง ${divisions.length} หมวด (เพิ่มอีก ${hiddenCount} หมวด)`}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${
              showAllDivisions ? 'rotate-180' : ''
            }`}
          />
        </button>
      )}
    </div>
  );
};
