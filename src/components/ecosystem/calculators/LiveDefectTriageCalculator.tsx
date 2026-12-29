'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Lock, CheckCircle2, ChevronDown } from 'lucide-react';
import {
  BoqDocSelectorBar,
  BoqDocStateNotice,
} from './BoqDocSelectorBar';
import {
  fmtThbExact,
  useLiveBoqDetail,
  useLiveBoqDocs,
} from './useLiveBoqData';

interface DefectTemplateItem {
  id: number;
  name: string;
  divisionCode: string;
  severity: 'structural' | 'aesthetic';
  status: 'open' | 'resolved';
}

const INITIAL_CHECKLIST: DefectTemplateItem[] = [
  {
    id: 1,
    name: 'ตรวจรอยร้าวโครงสร้าง คานและเสา',
    divisionCode: '02',
    severity: 'structural',
    status: 'open',
  },
  {
    id: 2,
    name: 'ตรวจความเรียบสีและผิวผนัง',
    divisionCode: '09',
    severity: 'aesthetic',
    status: 'resolved',
  },
  {
    id: 3,
    name: 'ตรวจกระเบื้องห้องน้ำและกันซึม',
    divisionCode: '06',
    severity: 'aesthetic',
    status: 'open',
  },
  {
    id: 4,
    name: 'ตรวจระบบไฟ ประปา และงานเฉพาะ',
    divisionCode: '12',
    severity: 'structural',
    status: 'open',
  },
];

export const LiveDefectTriageCalculator: React.FC = () => {
  const { docs, selectedDoc, setSelectedDocId, loading, error, reload } =
    useLiveBoqDocs();
  const { detail } = useLiveBoqDetail(selectedDoc?.id ?? null);
  const [defects, setDefects] = useState<DefectTemplateItem[]>(INITIAL_CHECKLIST);
  const [showDivisionLinks, setShowDivisionLinks] = useState<boolean>(false);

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

  const finalMilestone =
    detail?.defaultEscrowPlan?.milestones.find((m) => m.order === 7) ??
    detail?.defaultEscrowPlan?.milestones[detail.defaultEscrowPlan.milestones.length - 1] ??
    null;

  const divisionMap = new Map(
    (detail?.byDivision ?? selectedDoc.byDivision).map((d) => [d.divisionCode, d])
  );
  const openCount = defects.filter((d) => d.status === 'open').length;
  const openStructuralCount = defects.filter(
    (d) => d.status === 'open' && d.severity === 'structural'
  ).length;
  const isUnlocked = openCount === 0;

  const toggleStatus = (id: number) => {
    setDefects((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: d.status === 'open' ? 'resolved' : 'open' } : d
      )
    );
  };

  return (
    <div className="rounded-[22px] bg-white border border-slate-900/10 overflow-hidden">
      <BoqDocSelectorBar
        docs={docs}
        selectedDoc={selectedDoc}
        onSelect={setSelectedDocId}
      />

      {/* Clean Hero Lock Status */}
      <div className="p-4 border-b border-slate-900/[0.07] space-y-1.5">
        <span className="text-[10px] font-semibold text-slate-500 block">
          เงินงวดสุดท้ายที่กันไว้
        </span>
        <div
          className={`text-[32px] font-black leading-[0.9] tracking-[-0.04em] tabular-nums break-words ${
            isUnlocked ? 'text-[#059669]' : 'text-[#FF1A1A]'
          }`}
        >
          {finalMilestone ? `฿${fmtThbExact(finalMilestone.amountSatang)}` : 'กำลังโหลด...'}
        </div>
        <span
          className={`inline-flex items-center gap-1.5 text-[11.5px] font-bold ${
            isUnlocked ? 'text-[#059669]' : 'text-[#FF1A1A]'
          }`}
        >
          {isUnlocked ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>แก้ครบแล้ว พร้อมจ่ายงวดสุดท้าย</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>
                ล็อกไว้ • ค้าง {openCount} จุด
                {openStructuralCount > 0 ? ` (โครงสร้าง ${openStructuralCount})` : ''}
              </span>
            </>
          )}
        </span>
      </div>

      {/* Interactive Checklist (Clean 1-line Rows, Tap to Toggle) */}
      <div className="divide-y divide-slate-900/[0.07] text-xs">
        {defects.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => toggleStatus(d.id)}
            className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAFAFB] transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  d.status === 'resolved'
                    ? 'bg-[#059669]'
                    : d.severity === 'structural'
                    ? 'bg-[#FF1A1A]'
                    : 'bg-[#D97706]'
                }`}
              />
              <span
                className={`min-w-0 break-words ${
                  d.status === 'resolved'
                    ? 'line-through text-slate-400 font-medium'
                    : 'font-bold text-[#0F172A]'
                }`}
              >
                {d.name}
              </span>
            </div>

            <span
              className={`text-[10.5px] font-bold shrink-0 ${
                d.status === 'resolved'
                  ? 'text-[#059669]'
                  : d.severity === 'structural'
                  ? 'text-[#FF1A1A]'
                  : 'text-[#D97706]'
              }`}
            >
              {d.status === 'resolved'
                ? 'แก้แล้ว'
                : d.severity === 'structural'
                ? 'โครงสร้าง'
                : 'ตกแต่ง'}
            </span>
          </button>
        ))}
      </div>

      {/* Opt-in Linked Division Values & Note */}
      <div className="border-t border-slate-900/[0.07]">
        <button
          type="button"
          aria-expanded={showDivisionLinks}
          onClick={() => setShowDivisionLinks((prev) => !prev)}
          className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB] transition-colors"
        >
          <span className="text-[11.5px] font-bold text-[#0F172A]">
            ดูมูลค่าหมวดงานที่เกี่ยวข้อง
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
              showDivisionLinks ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>

        {showDivisionLinks && (
          <div className="px-4 pb-3.5 pt-2 bg-[#FAFAFB] border-t border-slate-900/[0.06] space-y-2 text-[11px] text-slate-600">
            {finalMilestone && (
              <div className="font-semibold text-[#0F172A]">{finalMilestone.title}</div>
            )}
            <div className="divide-y divide-slate-900/[0.06]">
              {defects.map((d) => {
                const div = divisionMap.get(d.divisionCode);
                if (!div) return null;
                return (
                  <div key={d.id} className="py-1.5 flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate">
                      หมวด {d.divisionCode}: {div.nameTh}
                    </span>
                    <span className="font-mono font-bold text-[#0F172A] tabular-nums shrink-0">
                      ฿{fmtThbExact(div.benchmarkSatang)}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-[10.5px] text-slate-500 pt-1">
              รายการตรวจเป็นแม่แบบสาธิต (แตะสลับสถานะได้) โดยผูกยอดงวดสุดท้ายจริงจากฐานข้อมูลโครงการ
            </p>
          </div>
        )}
      </div>

      {selectedDoc.projectId && (
        <div className="px-4 py-3 bg-white border-t border-slate-900/[0.07] flex justify-end">
          <Link
            href={`/project/${selectedDoc.projectId}`}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-900/15 bg-white text-[#0F172A] text-[11.5px] font-bold inline-flex items-center gap-1 hover:border-[#FF1A1A] transition-colors"
          >
            <span>ดูงวดงานจริง</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#FF1A1A]" />
          </Link>
        </div>
      )}
    </div>
  );
};
