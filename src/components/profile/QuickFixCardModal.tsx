'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Clock, ShieldCheck, UserCheck, X } from 'lucide-react';
import { NongDot } from '@/components/flow/NongDot';
import { resolveAISolution, AISolutionResult } from '@/lib/career-core';
import { parseProblemParts } from './RecentActivitySection';
import { QuickFixModalSections, type AISubTab } from './QuickFixModalSections';

const emptySubscribe = () => () => {};

export interface QuickFixCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  bounty: {
    id?: string;
    bountyId?: string;
    rawDescription?: string | null;
    targetOccupations?: Array<{ name: string }>;
    targetSkills?: Array<{ name: string }>;
    rewardText?: string | null;
    originDotCode?: string | null;
    occupation?: { name: string } | null;
    problemCategory?: string | null;
  } | null;
}

export function QuickFixCardModal({
  isOpen,
  onClose,
  bounty,
}: QuickFixCardModalProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [activeTab, setActiveTab] = useState<AISubTab>('diagnostic');
  const [showMeta, setShowMeta] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({
    1: false,
    2: false,
    3: false,
  });

  if (!mounted || !isOpen || !bounty) return null;

  const toggleStep = (stepNumber: number) => {
    setCheckedSteps((prev) => ({
      ...prev,
      [stepNumber]: !prev[stepNumber],
    }));
  };

  const displayCode =
    bounty.originDotCode ||
    (bounty.id ? `#${bounty.id.slice(-6).toUpperCase()}` : '#DOT-QUEST');

  const { problem, expectation } = parseProblemParts(bounty.rawDescription);
  const solution: AISolutionResult = resolveAISolution(
    bounty.rawDescription,
    bounty.targetOccupations,
    bounty.targetSkills
  );

  const frameEl = document.getElementById('mad-phone-frame');
  const overlayClass = frameEl ? 'absolute inset-0' : 'fixed inset-0';

  const handleClose = () => {
    setActiveTab('diagnostic');
    setShowMeta(false);
    onClose();
  };

  const modalContent = (
    <div
      className={`${overlayClass} z-[100] flex items-center justify-center p-3 bg-black/70 backdrop-blur-xs font-prompt animate-fadeIn`}
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="แนวทางแก้ปัญหาเบื้องต้น"
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAFAFB] border border-slate-900/15 rounded-[24px] p-4 shadow-2xl max-w-[398px] w-full max-h-[88%] flex flex-col relative z-10 overflow-hidden"
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white border border-slate-900/10 hover:border-[#FF1A1A] hover:text-[#FF1A1A] text-slate-700 flex items-center justify-center transition-colors cursor-pointer z-30"
          aria-label="ปิดหน้าต่าง"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Clean Plain-Language Header */}
        <div className="flex flex-col items-center text-center pt-0.5 pb-2.5 pr-8 pl-8 border-b border-slate-900/[0.07] shrink-0">
          <div className="mb-1.5">
            <NongDot mood="classic" size={28} color="red" />
          </div>
          <h2 className="text-[15px] font-black text-[#0F172A] tracking-tight">
            แนวทางแก้ปัญหาเบื้องต้น
          </h2>
          <p className="text-[11px] text-slate-500 font-medium">
            {solution.categoryTag}
          </p>
        </div>

        {/* Sub-tabs */}
        <div className="pt-2 pb-1 border-b border-slate-900/[0.07] shrink-0">
          <div className="flex items-center gap-3 overflow-x-auto scrollable-content">
            {(
              [
                { id: 'diagnostic', label: 'แนะนำคน', Icon: UserCheck },
                { id: 'sop', label: '3 ขั้นตอน', Icon: Clock },
                { id: 'kpi', label: 'เกณฑ์รับงาน', Icon: ShieldCheck },
                { id: 'all', label: 'ทั้งหมด', Icon: null },
              ] as const
            ).map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`min-h-[36px] pb-1.5 whitespace-nowrap text-xs shrink-0 inline-flex items-center gap-1 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#FF1A1A] font-black text-[#0F172A]'
                      : 'border-transparent font-medium text-slate-500 hover:text-[#0F172A]'
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto space-y-3 py-3 scrollable-content">
          <div className="bg-white rounded-2xl p-3 border border-slate-900/10 text-xs space-y-1">
            <div className="text-[10px] font-bold text-[#FF1A1A]">โจทย์ของคุณ</div>
            <p className="text-[#0F172A] font-bold leading-snug">{problem}</p>
            {expectation && (
              <p className="text-[11px] text-slate-500">เป้าหมาย: {expectation}</p>
            )}
          </div>

          <QuickFixModalSections
            activeTab={activeTab}
            solution={solution}
            checkedSteps={checkedSteps}
            onToggleStep={toggleStep}
          />

          <div className="bg-white rounded-2xl border border-slate-900/10 px-3.5">
            <button
              type="button"
              aria-expanded={showMeta}
              onClick={() => setShowMeta((prev) => !prev)}
              className="w-full min-h-[38px] flex items-center justify-between gap-2 text-xs font-bold text-slate-600"
            >
              <span>ดูรหัสอ้างอิงและที่มาข้อมูล</span>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 transition-transform ${
                  showMeta ? 'rotate-180 text-[#FF1A1A]' : ''
                }`}
              />
            </button>
            {showMeta && (
              <div className="pb-3 pt-1.5 border-t border-slate-900/[0.06] text-[10.5px] text-slate-500 space-y-1">
                <div className="font-mono">รหัส: {displayCode} · SMART AI CARD</div>
                <div>ดึงข้อมูลจาก Universal 8 โมดูล &amp; Specialized 7 ตำแหน่ง</div>
              </div>
            )}
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-900/[0.07] shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="w-full min-h-[42px] bg-[#0F172A] text-white font-bold rounded-full text-xs cursor-pointer"
          >
            เข้าใจแล้ว ปิดหน้านี้
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, frameEl || document.body);
}

export default QuickFixCardModal;
