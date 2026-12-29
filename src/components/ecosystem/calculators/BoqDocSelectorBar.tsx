'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { approvalShortLabel, type LiveBoqDocSummary } from './useLiveBoqData';

interface BoqDocStateNoticeProps {
  loading: boolean;
  error: string | null;
  hasDoc: boolean;
  onRetry: () => void;
}

export const BoqDocStateNotice: React.FC<BoqDocStateNoticeProps> = ({
  loading,
  error,
  hasDoc,
  onRetry,
}) => {
  if (loading) {
    return (
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-5 text-xs text-slate-500">
        กำลังดึงข้อมูลโครงการ...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#FF1A1A] font-semibold min-w-0 break-words">{error}</div>
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[40px] px-3.5 rounded-xl border border-slate-900/15 text-xs font-bold text-[#0F172A] inline-flex items-center gap-1.5 hover:border-[#FF1A1A] shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>ลองใหม่</span>
        </button>
      </div>
    );
  }

  if (!hasDoc) {
    return (
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 flex flex-col gap-3">
        <div className="text-xs text-slate-600 leading-relaxed">
          ยังไม่มีข้อมูลรายการงบในระบบ กรุณานำเข้าไฟล์ประมาณราคาก่อน
        </div>
        <Link
          href="/boq"
          className="min-h-[44px] px-4 rounded-xl bg-[#FF1A1A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
        >
          <span>นำเข้าใบประมาณราคา</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  return null;
};

interface BoqDocSelectorBarProps {
  docs: LiveBoqDocSummary[];
  selectedDoc: LiveBoqDocSummary;
  onSelect: (id: string) => void;
}

export const BoqDocSelectorBar: React.FC<BoqDocSelectorBarProps> = ({
  docs,
  selectedDoc,
  onSelect,
}) => {
  const isCertified = selectedDoc.approvalStatus === 'certified';

  return (
    <div className="px-4 py-3 bg-[#FAFAFB] border-b border-slate-900/[0.07] space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isCertified ? 'bg-[#059669]' : 'bg-[#D97706]'
            }`}
          />
          {docs.length > 1 ? (
            <select
              aria-label="เลือกโครงการ"
              value={selectedDoc.id}
              onChange={(e) => onSelect(e.target.value)}
              className="min-h-[36px] max-w-full min-w-0 rounded-lg border border-slate-900/15 bg-white px-2 text-xs font-bold text-[#0F172A] focus:border-[#FF1A1A] focus:outline-none"
            >
              {docs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.projectName}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs font-bold text-[#0F172A] truncate">
              {selectedDoc.projectName}
            </span>
          )}
        </div>
        <span
          className={`text-[10.5px] font-bold shrink-0 ${
            isCertified ? 'text-[#059669]' : 'text-[#D97706]'
          }`}
        >
          {approvalShortLabel(selectedDoc.approvalStatus)}
        </span>
      </div>

      <div className="text-[10.5px] text-slate-500 pl-4 tabular-nums truncate">
        {selectedDoc.tpsoProvinceName} • {selectedDoc.pricePeriod}
      </div>
    </div>
  );
};
