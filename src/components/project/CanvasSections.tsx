'use client';

import React from 'react';
import { Check, ChevronDown, Package, Plus } from 'lucide-react';
import DonutChart from '@/components/shared/DonutChart';

export const SPLIT_LABELS: Record<string, string> = {
  REVENUE_SHARE: 'แบ่งรายได้',
  FLAT_FEE: 'จ่ายเหมา',
  HYBRID: 'แบบผสม',
};

const CATEGORY_LABELS: Record<string, string> = {
  EQUIPMENT: 'อุปกรณ์',
  LABOR: 'แรงงาน',
  CASH: 'เงินสด',
  VENUE: 'สถานที่',
  IP: 'ลิขสิทธิ์และไอเดีย',
};

export interface CanvasResourceItem {
  id: string;
  label: string;
  category: string;
  equivalentValueSatang: number;
}

interface CanvasSectionsProps {
  splitType: string;
  isReadOnly: boolean;
  segments: Array<{ label: string; percentage: number; color: string }>;
  resources: CanvasResourceItem[];
  breakevenEnabled: boolean;
  breakevenAmount: string;
  showSummaryDetail: boolean;
  summaryText: string;
  status: string;
  onSplitChange: (type: string) => void;
  onOpenResourceModal: () => void;
  onBreakevenToggle: (enabled: boolean) => void;
  onBreakevenAmountChange: (val: string) => void;
  onToggleSummary: () => void;
}

export function CanvasSections({
  splitType,
  isReadOnly,
  segments,
  resources,
  breakevenEnabled,
  breakevenAmount,
  showSummaryDetail,
  summaryText,
  status,
  onSplitChange,
  onOpenResourceModal,
  onBreakevenToggle,
  onBreakevenAmountChange,
  onToggleSummary,
}: CanvasSectionsProps) {
  return (
    <>
      <section className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-4">
        <div className="flex gap-2 border-b border-slate-900/[0.07]">
          {(['REVENUE_SHARE', 'FLAT_FEE', 'HYBRID'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => onSplitChange(type)}
              disabled={isReadOnly}
              className={`flex-1 min-h-[38px] pb-2 text-xs border-b-2 transition-colors ${
                splitType === type
                  ? 'border-[#FF1A1A] font-black text-[#0F172A]'
                  : 'border-transparent font-medium text-slate-500'
              }`}
            >
              {SPLIT_LABELS[type]}
            </button>
          ))}
        </div>

        {segments.length > 0 && (
          <div className="py-1">
            <DonutChart segments={segments} />
          </div>
        )}
      </section>

      <section className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-900/[0.07]">
          <h2 className="text-[14px] font-black text-[#0F172A]">ทรัพยากรที่นำมาลง</h2>
          {!isReadOnly && (
            <button
              type="button"
              onClick={onOpenResourceModal}
              className="min-h-[36px] px-3 rounded-full border border-[#FF1A1A]/40 text-xs font-bold text-[#FF1A1A] inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>เพิ่ม</span>
            </button>
          )}
        </div>

        {resources.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">ยังไม่มีการระบุทรัพยากร</p>
        ) : (
          <div className="divide-y divide-slate-900/[0.07]">
            {resources.map((res: CanvasResourceItem) => (
              <div key={res.id} className="py-2.5 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-[#FAFAFB] border border-slate-900/10 flex items-center justify-center text-slate-600 shrink-0">
                    <Package className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-[#0F172A] truncate">{res.label}</div>
                    <div className="text-[10.5px] text-slate-500">
                      {CATEGORY_LABELS[res.category] || res.category}
                    </div>
                  </div>
                </div>
                <span className="font-extrabold text-xs text-[#FF1A1A] tabular-nums shrink-0">
                  ฿{(res.equivalentValueSatang / 100).toLocaleString('th-TH')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[14px] font-black text-[#0F172A]">จุดคุ้มทุนก่อนแบ่งกำไร</h2>
            <p className="text-[11px] text-slate-500">คืนทุนตั้งต้นก่อนเริ่มแบ่งส่วนแบ่ง</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={breakevenEnabled}
              onChange={(e) => onBreakevenToggle(e.target.checked)}
              disabled={isReadOnly}
            />
            <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:bg-[#FF1A1A] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
          </label>
        </div>

        {breakevenEnabled && (
          <div className="flex items-center border-b border-slate-900/20 focus-within:border-[#FF1A1A]">
            <span className="text-sm font-bold text-slate-400 mr-1.5">฿</span>
            <input
              type="number"
              inputMode="decimal"
              value={breakevenAmount}
              onChange={(e) => onBreakevenAmountChange(e.target.value)}
              disabled={isReadOnly}
              className="w-full min-h-[42px] bg-transparent outline-none font-black text-base text-[#0F172A] tabular-nums"
            />
          </div>
        )}

        <div className="border-t border-slate-900/[0.07] pt-1">
          <button
            type="button"
            aria-expanded={showSummaryDetail}
            onClick={onToggleSummary}
            className="w-full min-h-[38px] flex items-center justify-between gap-2 text-xs font-bold text-slate-700"
          >
            <span>ดูสรุปข้อตกลงและรหัสสถานะ</span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform ${
                showSummaryDetail ? 'rotate-180 text-[#FF1A1A]' : ''
              }`}
            />
          </button>
          {showSummaryDetail && (
            <div className="pt-2 space-y-1.5 text-xs text-slate-600 border-t border-slate-900/[0.06]">
              <p className="leading-relaxed whitespace-pre-wrap">{summaryText}</p>
              <div className="font-mono text-[10.5px] text-slate-400">
                {splitType} · {status}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

interface CanvasActionBarProps {
  status: string;
  hasUnsavedChanges: boolean;
  isSubmitting: boolean;
  onSave: () => void;
  onUpdateStatus: (next: string) => void;
}

export function CanvasActionBar({
  status,
  hasUnsavedChanges,
  isSubmitting,
  onSave,
  onUpdateStatus,
}: CanvasActionBarProps) {
  return (
    <div className="sticky bottom-0 bg-white border-t border-slate-900/10 p-3.5 flex items-center gap-2.5 shrink-0">
      {status === 'DRAFT' &&
        (hasUnsavedChanges ? (
          <button
            type="button"
            onClick={onSave}
            disabled={isSubmitting}
            className="w-full min-h-[44px] bg-[#059669] text-white text-xs font-bold rounded-full disabled:opacity-50"
          >
            {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onUpdateStatus('PROPOSED')}
            disabled={isSubmitting}
            className="w-full min-h-[44px] bg-[#FF1A1A] text-white text-xs font-bold rounded-full disabled:opacity-50"
          >
            {isSubmitting ? 'กำลังยื่น...' : 'ยื่นข้อเสนอ'}
          </button>
        ))}

      {status === 'PROPOSED' && (
        <>
          <button
            type="button"
            onClick={() => onUpdateStatus('COUNTERED')}
            disabled={isSubmitting}
            className="flex-1 min-h-[44px] bg-white border border-slate-900/15 text-[#0F172A] text-xs font-bold rounded-full disabled:opacity-50"
          >
            ปรับข้อเสนอ
          </button>
          <button
            type="button"
            onClick={() => onUpdateStatus('SIGNED')}
            disabled={isSubmitting}
            className="flex-1 min-h-[44px] bg-[#FF1A1A] text-white text-xs font-bold rounded-full disabled:opacity-50"
          >
            ยอมรับข้อตกลง
          </button>
        </>
      )}

      {status === 'SIGNED' && (
        <div className="w-full min-h-[44px] bg-emerald-50 text-[#059669] text-xs font-bold rounded-full flex items-center justify-center gap-1.5 border border-[#059669]/20">
          <Check className="w-4 h-4" />
          <span>ยืนยันข้อตกลงแล้ว</span>
        </div>
      )}
    </div>
  );
}
