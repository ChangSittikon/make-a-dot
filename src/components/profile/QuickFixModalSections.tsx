'use client';

import React from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  Layers,
  Repeat,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type { AISolutionResult } from '@/lib/career-core';

export type AISubTab = 'all' | 'diagnostic' | 'sop' | 'kpi';

interface QuickFixModalSectionsProps {
  activeTab: AISubTab;
  solution: AISolutionResult;
  checkedSteps: Record<number, boolean>;
  onToggleStep: (stepNum: number) => void;
}

export const QuickFixModalSections: React.FC<QuickFixModalSectionsProps> = ({
  activeTab,
  solution,
  checkedSteps,
  onToggleStep,
}) => {
  const completedCount = Object.values(checkedSteps).filter(Boolean).length;

  return (
    <>
      {(activeTab === 'all' || activeTab === 'diagnostic') && (
        <div className="bg-white rounded-2xl p-3.5 border border-slate-900/10 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-900/[0.07]">
            <span className="text-xs font-black text-[#0F172A] flex items-center gap-1.5 min-w-0">
              <UserCheck className="w-4 h-4 text-[#FF1A1A] shrink-0" />
              <span className="truncate">แนะนำคนและทักษะที่ตรงงาน</span>
            </span>
            <span className="text-[10px] font-mono font-bold text-slate-600 shrink-0">
              {solution.matchedRole.coordinateId}
            </span>
          </div>

          <div className="bg-[#FAFAFB] rounded-xl p-3 border border-slate-900/[0.07]">
            <div className="text-[10px] text-slate-500 font-bold">
              ผู้เชี่ยวชาญที่แนะนำ
            </div>
            <div className="text-xs font-black text-[#0F172A] mt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#FF1A1A] shrink-0" />
              <span className="break-words">{solution.matchedRole.roleName}</span>
            </div>
            <div className="text-[11px] text-slate-600 mt-1.5 flex items-start gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
              <span>
                ชุดเครื่องมือที่เกี่ยวข้อง:{' '}
                <strong className="text-[#0F172A]">{solution.matchedModule.shortName}</strong>{' '}
                ({solution.matchedModule.coordinateId})
              </span>
            </div>
          </div>

          <div className="bg-[#FAFAFB] rounded-xl p-3 border-l-4 border-l-[#FF1A1A] border border-slate-900/[0.07] text-xs">
            <div className="font-bold text-[#0F172A] mb-0.5 flex items-center gap-1 text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-[#FF1A1A] shrink-0" />
              <span>แนวคิดหลัก</span>
            </div>
            <p className="text-slate-700 text-[11px] leading-relaxed">
              &ldquo;{solution.philosophy}&rdquo;
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-[#0F172A] flex items-center gap-1">
              <FileCheck2 className="w-3.5 h-3.5 text-[#FF1A1A] shrink-0" />
              <span>ทักษะสำคัญที่ต้องใช้หน้างาน</span>
            </div>
            <ul className="divide-y divide-slate-900/[0.07] text-[11.5px] text-slate-700">
              {solution.competencies.map((comp, idx) => (
                <li key={idx} className="flex items-start gap-2 py-2">
                  <Check className="w-3.5 h-3.5 text-[#FF1A1A] shrink-0 mt-0.5" />
                  <span className="leading-snug">{comp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {(activeTab === 'all' || activeTab === 'sop') && (
        <div className="bg-white rounded-2xl p-3.5 border border-slate-900/10 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-900/[0.07]">
            <span className="text-xs font-black text-[#0F172A] flex items-center gap-1.5 min-w-0">
              <Clock className="w-4 h-4 text-[#FF1A1A] shrink-0" />
              <span className="truncate">3 ขั้นตอนทำได้ทันทีใน 24 ชม.</span>
            </span>
            <span className="text-[10.5px] font-bold text-[#FF1A1A] shrink-0 tabular-nums">
              {completedCount}/3 ทำแล้ว
            </span>
          </div>

          <div className="space-y-2">
            {solution.sopSteps.map((step, idx) => {
              const stepNum = idx + 1;
              const isChecked = Boolean(checkedSteps[stepNum]);
              return (
                <button
                  key={stepNum}
                  type="button"
                  onClick={() => onToggleStep(stepNum)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors flex items-start gap-2.5 ${
                    isChecked
                      ? 'bg-red-50/40 border-[#FF1A1A] text-[#0F172A]'
                      : 'bg-[#FAFAFB] border-slate-900/10 hover:border-slate-900/25'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    readOnly
                    className="w-4 h-4 mt-0.5 rounded accent-[#FF1A1A] shrink-0 pointer-events-none"
                  />
                  <div className="flex-1 min-w-0 text-[11px]">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="font-bold text-[#0F172A] leading-snug">
                        <span className="text-[10px] font-mono font-bold text-[#FF1A1A] mr-1.5">
                          {step.timeframe}
                        </span>
                        {step.title}
                      </span>
                      <span className="text-[10px] font-bold text-slate-600 shrink-0">
                        {step.tag}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-snug">{step.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(activeTab === 'all' || activeTab === 'kpi') && (
        <div className="bg-white rounded-2xl p-3.5 border border-slate-900/10 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-900/[0.07]">
            <span className="text-xs font-black text-[#0F172A] flex items-center gap-1.5 min-w-0">
              <ShieldCheck className="w-4 h-4 text-[#FF1A1A] shrink-0" />
              <span className="truncate">เกณฑ์แบ่งงวดและตรวจรับงาน</span>
            </span>
          </div>

          <div className="grid grid-cols-3 divide-x divide-slate-900/[0.07] py-1 text-center">
            {solution.kpiPhases.map((phase, pIdx) => (
              <div key={pIdx} className="px-1.5 min-w-0">
                <div className="text-[10px] font-bold text-slate-500">{phase.phase}</div>
                <div className="text-sm font-black text-[#0F172A] mt-0.5 tabular-nums">
                  {phase.pct}
                </div>
                <div className="text-[10px] text-slate-600 mt-1 leading-tight">
                  {phase.title}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2.5 border-t border-slate-900/[0.07] space-y-1">
            <div className="font-bold text-[#0F172A] text-[11px] flex items-center gap-1.5">
              <Repeat className="w-3.5 h-3.5 text-[#FF1A1A] shrink-0" />
              <span>ทางเลือกประหยัดทุนหรือแลกเปลี่ยนแรง</span>
            </div>
            <p className="text-slate-600 text-[11px] leading-snug">
              {solution.resourceSwapOptions}
            </p>
          </div>

          <div className="pt-2 border-t border-slate-900/[0.07] space-y-1.5">
            <div className="text-[11px] font-bold text-[#0F172A]">
              เกณฑ์ตรวจรับก่อนปล่อยเงิน
            </div>
            <ul className="space-y-1 text-[11px] text-slate-700">
              {solution.acceptanceCriteria.map((crit, cIdx) => (
                <li key={cIdx} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF1A1A] shrink-0 mt-0.5" />
                  <span className="leading-snug">{crit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
};
