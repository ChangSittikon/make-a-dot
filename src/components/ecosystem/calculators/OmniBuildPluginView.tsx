'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  BoqDocSelectorBar,
  BoqDocStateNotice,
} from './BoqDocSelectorBar';
import {
  approvalLabel,
  factorFModeLabel,
  fmtThbExact,
  fmtThbRawExact,
  laborBasisLabel,
  useLiveBoqDocs,
} from './useLiveBoqData';

export const OmniBuildPluginView: React.FC = () => {
  const { docs, selectedDoc, setSelectedDocId, loading, error, reload } =
    useLiveBoqDocs();
  const [customArea, setCustomArea] = useState<number | null>(null);
  const [showSourceDetail, setShowSourceDetail] = useState<boolean>(false);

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

  const baseArea = selectedDoc.usableAreaSqm > 0 ? selectedDoc.usableAreaSqm : 0;
  const isScaled =
    baseArea > 0 && customArea !== null && Math.abs(customArea - baseArea) > 0.01;
  const activeArea = isScaled && customArea !== null ? customArea : baseArea;
  const scaleRatio = isScaled && baseArea > 0 ? activeArea / baseArea : 1;

  const netWithVatSatang = Math.round(selectedDoc.netTotalWithVatSatang * scaleRatio);
  const directSatang = Math.round(selectedDoc.directCostSatang * scaleRatio);
  const materialSatang = Math.round(selectedDoc.materialTotalSatang * scaleRatio);
  const laborSatang = Math.round(selectedDoc.laborTotalSatang * scaleRatio);
  const layer2SpreadSatang = Math.max(0, netWithVatSatang - directSatang);
  const ubsReserveSatang = Math.round(layer2SpreadSatang * 0.1);
  const avgPerSqm =
    baseArea > 0 ? selectedDoc.netTotalWithVatSatang / 100 / baseArea : null;
  const estimateLineCount = selectedDoc.byDivision.reduce(
    (sum, d) => sum + d.estimateLineCount,
    0
  );

  const handleSelectDoc = (id: string) => {
    setSelectedDocId(id);
    setCustomArea(null);
  };

  return (
    <div className="rounded-[22px] bg-white border border-slate-900/10 overflow-hidden">
      <BoqDocSelectorBar
        docs={docs}
        selectedDoc={selectedDoc}
        onSelect={handleSelectDoc}
      />

      {/* Clean Hero Metric — 1 core number + concise context */}
      <div className="p-4 border-b border-slate-900/[0.07] space-y-2">
        <span className="text-[10px] font-semibold tracking-[0.06em] text-slate-500 block">
          {isScaled
            ? `งบประเมินตามพื้นที่ ${activeArea.toLocaleString('th-TH')} ตร.ม. (รวมภาษี)`
            : 'งบรวมทั้งโครงการ (รวมภาษีแล้ว)'}
        </span>
        <div className="text-[34px] font-black leading-[0.88] tracking-[-0.04em] text-[#FF1A1A] tabular-nums break-words">
          ฿{fmtThbExact(netWithVatSatang)}
        </div>
        {avgPerSqm !== null && (
          <p className="text-[11.5px] text-slate-600 tabular-nums">
            เฉลี่ย ฿{fmtThbRawExact(avgPerSqm)}/ตร.ม. • พื้นที่จริง{' '}
            {baseArea.toLocaleString('th-TH')} ตร.ม.
          </p>
        )}
      </div>

      {/* 2 Clean Hairline Rows (No Box-in-Box) */}
      <div className="divide-y divide-slate-900/[0.07] text-xs">
        <div className="px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-mono text-[10.5px] font-bold text-[#FF1A1A] mr-1.5 tabular-nums">
              01
            </span>
            <span className="font-bold text-[#0F172A]">ค่าของและค่าแรง</span>
            <p className="text-[10.5px] text-slate-500 mt-0.5 tabular-nums break-words">
              ของ ฿{fmtThbExact(materialSatang)} · แรง ฿{fmtThbExact(laborSatang)}
            </p>
          </div>
          <span className="font-mono font-extrabold text-[#0F172A] tabular-nums shrink-0">
            ฿{fmtThbExact(directSatang)}
          </span>
        </div>

        <div className="px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-mono text-[10.5px] font-bold text-[#FF1A1A] mr-1.5 tabular-nums">
              02
            </span>
            <span className="font-bold text-[#0F172A]">ค่าบริหาร กำไร และภาษี</span>
            <p className="text-[10.5px] text-slate-500 mt-0.5">
              กันสำรอง 10% · แบ่งจ่ายตามงวดงาน
            </p>
          </div>
          <span className="font-mono font-extrabold text-[#059669] tabular-nums shrink-0">
            ฿{fmtThbExact(layer2SpreadSatang)}
          </span>
        </div>
      </div>

      {/* Simple Area Comparison Input */}
      {baseArea > 0 && (
        <div className="px-4 py-3 border-t border-slate-900/[0.07] flex items-center justify-between gap-2 bg-[#FAFAFB]">
          <label
            htmlFor="omnibuild-area-scale"
            className="text-xs font-bold text-[#0F172A] min-w-0"
          >
            เทียบตามพื้นที่บ้านคุณ (ตร.ม.)
          </label>
          <div className="flex items-center gap-1.5 shrink-0">
            <input
              id="omnibuild-area-scale"
              type="number"
              min={10}
              max={10000}
              step="0.1"
              value={isScaled && customArea !== null ? customArea : baseArea}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (Number.isFinite(val) && val > 0) {
                  setCustomArea(Math.min(10000, Math.max(10, val)));
                }
              }}
              className="w-24 min-h-[40px] px-2.5 rounded-xl border border-slate-900/15 bg-white focus:border-[#FF1A1A] focus:outline-none text-right font-mono font-bold text-xs text-[#0F172A] tabular-nums"
            />
            {isScaled && (
              <button
                type="button"
                onClick={() => setCustomArea(null)}
                aria-label="คืนค่าพื้นที่จริงโครงการ"
                className="min-h-[40px] px-2.5 rounded-xl border border-slate-900/15 bg-white text-[11px] font-bold text-[#0F172A] hover:border-[#FF1A1A] inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>คืนค่า</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Opt-in Specialist Source Details (Progressive Disclosure) */}
      <div className="border-t border-slate-900/[0.07]">
        <button
          type="button"
          aria-expanded={showSourceDetail}
          onClick={() => setShowSourceDetail((prev) => !prev)}
          className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB] transition-colors"
        >
          <span className="text-[11.5px] font-bold text-[#0F172A]">
            ดูที่มาตัวเลขและข้อมูลอ้างอิง
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
              showSourceDetail ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>

        {showSourceDetail && (
          <div className="px-4 pb-3.5 pt-1 bg-[#FAFAFB] border-t border-slate-900/[0.06] space-y-2 text-[11px] text-slate-600 tabular-nums">
            <div className="flex items-center justify-between gap-2 pt-1.5">
              <span>รหัสโครงการ</span>
              <span className="font-mono font-bold text-[#0F172A] break-all">
                {selectedDoc.projectCode}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>สถานะรับรอง</span>
              <span className="font-bold text-[#D97706]">
                {approvalLabel(selectedDoc.approvalStatus)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>แหล่งข้อมูล</span>
              <span className="font-semibold text-[#0F172A] text-right">
                {selectedDoc.sourceApp}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>เกณฑ์ค่าแรง / Factor F</span>
              <span className="font-semibold text-[#0F172A] text-right">
                {laborBasisLabel(selectedDoc.laborBasis)} • {factorFModeLabel(selectedDoc.factorFMode)}{' '}
                ({selectedDoc.factorFWithVat.toFixed(4)})
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>รายการกลาง BF-1</span>
              <span className="font-semibold text-[#0F172A]">
                {selectedDoc.lineCount} แถว
                {estimateLineCount > 0 ? ` (รอรับรอง ${estimateLineCount})` : ''}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>กันสำรอง UBS 10%</span>
              <span className="font-mono font-semibold text-[#0F172A]">
                ฿{fmtThbExact(ubsReserveSatang)}
              </span>
            </div>
            <div className="flex items-start gap-1.5 pt-1.5 border-t border-slate-900/[0.06] text-[10.5px]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
              <span>
                คลังพักกุญแจ 2 ใน 3 รองรับ 4 ช่องทาง (เงินโอน เงินสดมีพยาน USDT Dot Coin) • ปลั๊กอิน Tier 4 ส่วนแบ่ง 70% • เทียบใบเสนอราคาแล้ว {selectedDoc.quoteCount} ฉบับ
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Real Project Link Only (No duplicate /boq button — primary CTA is in sticky footer) */}
      {selectedDoc.projectId && (
        <div className="px-4 py-3 bg-white border-t border-slate-900/[0.07] flex justify-end">
          <Link
            href={`/project/${selectedDoc.projectId}`}
            className="min-h-[40px] px-3.5 inline-flex items-center gap-1 rounded-xl border border-slate-900/15 bg-white hover:border-[#FF1A1A] text-[11.5px] font-bold text-[#0F172A] transition-colors"
          >
            <span>ดูหน้าโครงการจริง</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#FF1A1A]" />
          </Link>
        </div>
      )}
    </div>
  );
};
