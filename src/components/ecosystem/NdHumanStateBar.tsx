'use client';

import React from 'react';
import { HumanStateContext } from '@/lib/ecosystem-tools/types';
import { D1_STATES } from '@/lib/ecosystem-tools/nd-matrix-and-core-registry';
import { Flame, ShieldAlert } from 'lucide-react';

interface NdHumanStateBarProps {
  context: HumanStateContext;
  onChange: (newContext: HumanStateContext) => void;
  embedded?: boolean;
  isPcMode?: boolean;
  stepCode?: string;
}

export const NdHumanStateBar: React.FC<NdHumanStateBarProps> = ({
  context,
  onChange,
  embedded = false,
  isPcMode = false,
  stepCode = '01',
}) => {
  const currentD1 = D1_STATES.find((s) => s.code === context.activeD1) || D1_STATES[0];

  const handleSelectD1 = (code: string) => {
    const target = D1_STATES.find((s) => s.code === code) || D1_STATES[0];
    onChange({
      ...context,
      activeD1: code,
      activeSubD1: target.subNodes[0].code,
    });
  };

  const handleSelectSubD1 = (subCode: string) => {
    onChange({
      ...context,
      activeSubD1: subCode,
    });
  };

  const toggleStress = () => {
    onChange({
      ...context,
      isStressAlert: !context.isStressAlert,
    });
  };

  return (
    <div
      className={
        embedded
          ? 'rounded-[22px] bg-white border border-slate-900/10 p-3.5 font-prompt'
          : 'bg-white border-b border-slate-900/10 px-3 py-2.5 sm:px-4 sm:py-3 font-prompt'
      }
    >
      {/* Row 1: Plain Human Question + Mode Switch (>=36px Hit Target) */}
      <div className="flex flex-wrap items-center justify-between gap-2 w-full mb-2.5">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="text-[11px] font-mono font-bold text-[#FF1A1A] shrink-0">
            {stepCode}
          </span>
          <span className="text-xs font-extrabold text-[#0F172A]">
            ตอนนี้คุณอยู่ในสถานะไหน
          </span>
        </div>

        <button
          type="button"
          onClick={toggleStress}
          className={`min-h-[36px] px-3 rounded-full text-[11px] font-bold transition-all flex items-center gap-1.5 border shrink-0 ${
            context.isStressAlert
              ? 'bg-[#FF1A1A] text-white border-[#FF1A1A]'
              : 'bg-white text-[#0F172A] border-slate-900/15 hover:border-slate-900/35'
          }`}
        >
          {context.isStressAlert ? (
            <>
              <Flame className="w-3.5 h-3.5 text-white" />
              <span>โหมดด่วน 90 นาที</span>
            </>
          ) : (
            <>
              <ShieldAlert className="w-3.5 h-3.5 text-slate-500" />
              <span>โหมดปกติ</span>
            </>
          )}
        </button>
      </div>

      {/* Row 2: Life Status Switch Pad (2x2 inside mobile frame, 4-col in PC mode) */}
      <div
        className={`grid ${
          embedded && !isPcMode ? 'grid-cols-2' : 'grid-cols-4'
        } gap-1 w-full bg-[#F8FAFC] p-1 rounded-xl border border-slate-900/10`}
      >
        {D1_STATES.map((s) => {
          const isActive = context.activeD1 === s.code;
          return (
            <button
              key={s.code}
              type="button"
              onClick={() => handleSelectD1(s.code)}
              className={`min-h-[36px] text-[11.5px] px-2 text-center rounded-lg transition-all ${
                isActive
                  ? 'bg-white text-[#0F172A] font-extrabold border-b-2 border-[#FF1A1A] shadow-2xs'
                  : 'text-slate-600 font-medium hover:text-[#0F172A]'
              }`}
            >
              <span className="block">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Row 3: Sub-role Hairline Ruler Tabs (Wrap cleanly in embedded mobile pane so no text clips) */}
      <div className="mt-2 pt-1.5 border-t border-slate-900/[0.07] flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 flex-1 min-w-0">
          <span className="text-[10.5px] text-slate-500 shrink-0">บทบาทย่อย:</span>
          {currentD1.subNodes.map((sub) => {
            const isSubActive = context.activeSubD1 === sub.code;
            return (
              <button
                key={sub.code}
                type="button"
                onClick={() => handleSelectSubD1(sub.code)}
                className={`min-h-[32px] px-2 text-[11.5px] transition-all shrink-0 whitespace-nowrap border-b-2 ${
                  isSubActive
                    ? 'border-[#FF1A1A] text-[#0F172A] font-extrabold'
                    : 'border-transparent text-slate-600 font-medium hover:text-[#0F172A]'
                }`}
                title={sub.description}
              >
                {sub.title}
              </button>
            );
          })}
        </div>

        {context.isStressAlert && (
          <span className="text-[10px] font-mono font-bold text-[#FF1A1A] shrink-0">
            SOP 90m
          </span>
        )}
      </div>
    </div>
  );
};
