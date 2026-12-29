'use client';

import React, { useState, useMemo } from 'react';
import {
  HIDDEN_NODES_CATALOG,
  calculateHiddenNodesValuation,
  HiddenNodeCategoryId,
} from '@/lib/career-core';
import { PhoneFramePortal } from '@/components/shared/PhoneFramePortal';
import {
  X,
  Coins,
  MapPin,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface HiddenNodesScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyToCapTable?: (valuationData: {
    totalValuationThb: number;
    sweatThb: number;
    equipThb: number;
    venueThb: number;
    ipThb: number;
    selectedNodeIds: string[];
  }) => void;
  onFindLocalPartners?: (selectedNodeIds: string[]) => void;
  initialSelectedIds?: string[];
}

const CATEGORY_TABS: { id: HiddenNodeCategoryId | 'all'; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด (10)' },
  { id: 'location', label: 'ทำเล' },
  { id: 'people', label: 'คนรู้จัก' },
  { id: 'assets', label: 'เครื่องมือ' },
  { id: 'time', label: 'เวลาว่าง' },
  { id: 'grit', label: 'ความอึด' },
];

export const HiddenNodesScannerModal: React.FC<HiddenNodesScannerModalProps> = ({
  isOpen,
  onClose,
  onApplyToCapTable,
  onFindLocalPartners,
  initialSelectedIds = ['time_night_owl', 'grit_bold_negotiation'],
}) => {
  const validIds = useMemo(
    () => new Set(HIDDEN_NODES_CATALOG.map((item) => item.id)),
    []
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    initialSelectedIds.filter((id) => validIds.has(id))
  );
  const [activeTab, setActiveTab] = useState<HiddenNodeCategoryId | 'all'>('all');
  const [showExplain, setShowExplain] = useState(false);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const valuationResult = useMemo(
    () => calculateHiddenNodesValuation(selectedIds),
    [selectedIds]
  );

  const totalValuation = valuationResult.totalEstimatedValuationThb;

  const filteredItems = useMemo(() => {
    if (activeTab === 'all') return HIDDEN_NODES_CATALOG;
    return HIDDEN_NODES_CATALOG.filter((item) => item.category === activeTab);
  }, [activeTab]);

  if (!isOpen) return null;

  const handleApply = () => {
    if (onApplyToCapTable) {
      onApplyToCapTable({
        totalValuationThb: totalValuation,
        sweatThb: valuationResult.breakdown.sweatThb,
        equipThb: valuationResult.breakdown.equipThb,
        venueThb: valuationResult.breakdown.venueThb,
        ipThb: valuationResult.breakdown.ipThb,
        selectedNodeIds: selectedIds,
      });
    }
    onClose();
  };

  const handleLocal = () => {
    if (onFindLocalPartners) {
      onFindLocalPartners(selectedIds);
    }
    onClose();
  };

  return (
    <PhoneFramePortal>
      {(inFrame) => (
        <div
          className={`${inFrame ? 'absolute inset-0' : 'fixed inset-0'} z-[100] flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs font-prompt`}
          onClick={onClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="ประเมินทุนรอบตัวที่มีอยู่"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[404px] max-h-[90%] flex flex-col bg-white rounded-[22px] shadow-2xl border border-slate-900/12 overflow-hidden"
          >
            {/* Header */}
            <header className="px-4 py-3.5 bg-white border-b border-slate-900/[0.08] flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono font-bold text-[#FF1A1A] tracking-[0.12em]">
                    01
                  </span>
                  <h3 className="text-sm font-black text-[#0F172A] truncate">
                    ประเมินทุนรอบตัวที่มีอยู่
                  </h3>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                  ไม่มีเงินสดก็เริ่มได้ แค่เลือกสิ่งที่มีรอบตัว
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่าง"
                className="w-9 h-9 rounded-full border border-slate-900/10 flex items-center justify-center text-slate-600 hover:border-[#FF1A1A] hover:text-[#FF1A1A] transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            {/* Poster Valuation Summary */}
            <section className="px-4 py-3 bg-[#FAFAFB] border-b border-slate-900/[0.08] shrink-0">
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500 block">
                    มูลค่าทุนที่ประเมินได้
                  </span>
                  <div className="text-[30px] font-black leading-[0.95] tracking-[-0.04em] tabular-nums text-[#0F172A] mt-1">
                    ฿{totalValuation.toLocaleString('th-TH')}
                  </div>
                </div>
                <span className="text-[11px] font-bold text-slate-600 tabular-nums shrink-0 pb-0.5">
                  เลือก {selectedIds.length}/10 ข้อ
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowExplain((v) => !v)}
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-[#0F172A] min-h-[28px]"
              >
                <span>{showExplain ? 'ซ่อนรายละเอียดการคำนวณ' : 'ดูสัดส่วนและคำอธิบายเพิ่มเติม'}</span>
                {showExplain ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {showExplain && (
                <div className="mt-2 pt-2 border-t border-slate-900/[0.07] space-y-2 text-[11px] text-slate-600">
                  <p className="leading-relaxed">
                    ระบบนับทำเล เวลาว่าง เครื่องมือ คนรู้จัก และความอึด เป็นมูลค่าหุ้นลงแรงและอุปกรณ์
                    (Hidden Nodes / Sweat &amp; Equip Equity) เพื่อนำไปใส่ในตารางแบ่งหุ้น (Cap Table)
                  </p>
                  {totalValuation > 0 && (
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 tabular-nums text-[11px]">
                      {valuationResult.breakdown.sweatThb > 0 && (
                        <div>ลงแรง/ทักษะ: <strong className="text-[#0F172A]">฿{valuationResult.breakdown.sweatThb.toLocaleString('th-TH')}</strong></div>
                      )}
                      {valuationResult.breakdown.equipThb > 0 && (
                        <div>เครื่องมือ/รถ: <strong className="text-[#0F172A]">฿{valuationResult.breakdown.equipThb.toLocaleString('th-TH')}</strong></div>
                      )}
                      {valuationResult.breakdown.venueThb > 0 && (
                        <div>ทำเล/พื้นที่: <strong className="text-[#0F172A]">฿{valuationResult.breakdown.venueThb.toLocaleString('th-TH')}</strong></div>
                      )}
                      {valuationResult.breakdown.ipThb > 0 && (
                        <div>คนรู้จัก: <strong className="text-[#0F172A]">฿{valuationResult.breakdown.ipThb.toLocaleString('th-TH')}</strong></div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Category Switcher Tabs */}
            <nav className="px-3 py-2 bg-white border-b border-slate-900/[0.08] shrink-0 flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {CATEGORY_TABS.map((cat) => {
                const isActive = activeTab === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveTab(cat.id)}
                    className={`min-h-[34px] px-3 rounded-full text-[11px] font-bold shrink-0 transition-colors border ${
                      isActive
                        ? 'bg-white text-[#0F172A] border-[#0F172A] border-b-2 border-b-[#FF1A1A]'
                        : 'bg-[#FAFAFB] text-slate-600 border-slate-900/10 hover:border-slate-900/25'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </nav>

            {/* Items Checklist */}
            <div className="flex-1 min-h-0 overflow-y-auto px-4 divide-y divide-slate-900/[0.07]">
              {filteredItems.map((item) => {
                const isChecked = selectedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className="w-full py-3 flex items-start gap-3 text-left transition-colors hover:bg-[#FAFAFB] min-h-[48px]"
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                        isChecked
                          ? 'bg-[#FF1A1A] border-[#FF1A1A] text-white'
                          : 'bg-white border-slate-900/25'
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[12.5px] font-bold text-[#0F172A] leading-snug">
                          {item.label}
                        </span>
                        <span className="text-[11px] font-bold tabular-nums text-[#059669] shrink-0">
                          +฿{item.baseEstimatedValuationThb.toLocaleString('th-TH')}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                        {item.subLabel}
                      </p>
                      {isChecked && (
                        <p className="text-[10.5px] text-slate-600 leading-snug mt-1">
                          แนวทางใช้จริง: {item.suggestedAction}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <footer className="px-4 py-3 bg-white border-t border-slate-900/[0.08] shrink-0 space-y-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLocal}
                  className="min-h-[42px] px-3 rounded-full bg-white border border-slate-900/15 hover:border-slate-900/40 text-[#0F172A] text-[11.5px] font-bold flex items-center justify-center gap-1.5 shrink-0 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>หาคู่ค้าใกล้บ้าน</span>
                </button>

                <button
                  type="button"
                  onClick={handleApply}
                  disabled={totalValuation === 0}
                  className={`flex-1 min-h-[42px] px-4 rounded-full text-white text-[12px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                    totalValuation > 0
                      ? 'bg-[#FF1A1A] hover:opacity-95 active:scale-[0.98]'
                      : 'bg-slate-300 cursor-not-allowed'
                  }`}
                >
                  <Coins className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">นำไปใส่ตารางแบ่งหุ้น</span>
                </button>
              </div>
            </footer>
          </div>
        </div>
      )}
    </PhoneFramePortal>
  );
};
