'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { EcosystemTool, HumanStateContext } from '@/lib/ecosystem-tools/types';
import { ALL_REGISTERED_TOOLS } from '@/lib/ecosystem-tools/tool-registry';
import {
  LifeSituation,
  buildLifePlan,
  buildHumanContext,
  isCompleteSituation,
} from '@/lib/ecosystem-tools/life-triage';
import { LifeTriageSteps } from './LifeTriageSteps';
import { ChevronLeft, ChevronRight, Compass, X } from 'lucide-react';

const STORAGE_KEY = 'mad.life-triage.v1';

interface LifeTriageToolProps {
  onContextChange: (next: HumanStateContext) => void;
  onSelectTool: (tool: EcosystemTool) => void;
  isPcMode?: boolean;
}

const readSavedSituation = (): LifeSituation | null => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LifeSituation>;
    return isCompleteSituation(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export const LifeTriageTool: React.FC<LifeTriageToolProps> = ({
  onContextChange,
  onSelectTool,
  isPcMode = false,
}) => {
  const [situation, setSituation] = useState<Partial<LifeSituation>>({});
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [checked, setChecked] = useState<boolean[]>([false, false, false]);

  /* คืนคำตอบเดิมหลังรีเฟรช โดยไม่ทำให้ server กับ client render ไม่ตรงกัน */
  useEffect(() => {
    const saved = readSavedSituation();
    if (!saved) return;
    const timer = window.setTimeout(() => {
      setSituation(saved);
      onContextChange(buildHumanContext(saved));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [onContextChange]);

  const plan = useMemo(
    () => (isCompleteSituation(situation) ? buildLifePlan(situation) : null),
    [situation]
  );

  const selectedTool = plan
    ? ALL_REGISTERED_TOOLS.find((tool) => tool.id === plan.toolId)
    : undefined;

  const openTool = () => {
    const saved = readSavedSituation();
    if (saved) {
      setSituation(saved);
      setStep(3);
    } else {
      setStep(0);
    }
    setChecked([false, false, false]);
    setIsOpen(true);
  };

  const commitSituation = (next: LifeSituation) => {
    setSituation(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* เก็บไม่ได้ก็ใช้ต่อได้ในรอบนี้ */
    }
    onContextChange(buildHumanContext(next));
  };

  const answer = <K extends keyof LifeSituation>(key: K, value: LifeSituation[K]) => {
    const next: Partial<LifeSituation> = { ...situation, [key]: value };

    if (key === 'income') {
      delete next.pressure;
      delete next.time;
    }
    if (key === 'pressure') {
      delete next.time;
    }

    setSituation(next);

    if (isCompleteSituation(next)) {
      commitSituation(next);
      setChecked([false, false, false]);
      setStep(3);
      return;
    }

    setStep((current) => Math.min(2, current + 1));
  };

  const toggleStep = (index: number) => {
    setChecked((current) =>
      current.map((value, itemIndex) => (itemIndex === index ? !value : value))
    );
  };

  const summary = plan ? plan.headline : 'ตอบ 3 ข้อ รู้ว่าสัปดาห์นี้ควรเริ่มอะไร';

  const dialogNode = isOpen ? (
    <div
      className={`absolute inset-0 z-[130] bg-slate-900/50 backdrop-blur-[2px] flex flex-col font-prompt ${
        isPcMode ? 'items-center justify-center p-4' : 'items-center justify-end pt-8'
      }`}
      onClick={() => setIsOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="ชีวิตฉันตอนนี้"
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[430px] bg-white border border-slate-900/10 flex flex-col shadow-2xl overflow-hidden animate-slide-up ${
          isPcMode ? 'rounded-[26px] max-h-[90%]' : 'rounded-t-[26px] max-h-full'
        }`}
      >
        <header className="px-4 pt-2.5 pb-3 border-b border-slate-900/10 bg-white shrink-0">
          {!isPcMode && (
            <div
              aria-hidden="true"
              className="w-9 h-1 rounded-full bg-slate-900/15 mx-auto mb-2.5"
            />
          )}
          <div className="flex items-center gap-2.5">
            {step > 0 && step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((current) => Math.max(0, current - 1))}
                aria-label="ย้อนกลับ"
                className="w-9 h-9 rounded-full border border-slate-900/10 flex items-center justify-center text-slate-600 hover:border-slate-900/35 shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            ) : (
              <span className="w-9 h-9 rounded-full bg-[#F8FAFC] border border-slate-900/[0.08] flex items-center justify-center text-[#0F172A] shrink-0">
                <Compass className="w-4 h-4" />
              </span>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[10.5px] font-mono font-bold text-[#FF1A1A] tabular-nums">
                  {step === 3 ? '03' : `0${step + 1}`}/03
                </span>
                <h3 className="text-[15px] font-extrabold text-[#0F172A] leading-tight">
                  ชีวิตฉันตอนนี้
                </h3>
              </div>
              <p className="text-[11px] text-slate-500 truncate">
                {step === 3
                  ? 'แผนเริ่มต้นของคุณ'
                  : 'ตอบสั้นๆ 3 ข้อ ไม่ต้องใช้ชื่อหรือเลขบัตร'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="ปิด"
              className="w-9 h-9 rounded-full border border-slate-900/10 flex items-center justify-center text-slate-600 hover:border-slate-900/35 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="flex gap-1 px-4 pt-3 shrink-0" aria-hidden>
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className={`h-[2px] flex-1 transition-colors ${
                step >= index ? 'bg-[#FF1A1A]' : 'bg-slate-900/10'
              }`}
            />
          ))}
        </div>

        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 bg-[#FAFAFB]">
          <LifeTriageSteps
            step={step}
            plan={plan}
            checked={checked}
            selectedTool={selectedTool}
            onAnswer={answer}
            onToggleStep={toggleStep}
            onOpenTool={(tool) => {
              setIsOpen(false);
              onSelectTool(tool);
            }}
            onResetToStepZero={() => setStep(0)}
          />
        </main>
      </div>
    </div>
  ) : null;

  const portalTarget =
    isOpen && typeof document !== 'undefined'
      ? document.getElementById(isPcMode ? 'ecosystem-pc-frame' : 'ecosystem-mobile-frame')
      : null;

  return (
    <>
      <section className="rounded-[22px] bg-white border border-slate-900/10 overflow-hidden">
        <button
          type="button"
          onClick={openTool}
          data-life-triage-entry
          className="w-full min-h-[64px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors hover:bg-[#F8FAFC] active:scale-[0.99] group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#F8FAFC] border border-slate-900/[0.08] flex items-center justify-center text-[#0F172A] shrink-0 group-hover:border-[#FF1A1A]/40">
              <Compass className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[10.5px] font-mono font-bold text-[#FF1A1A]">01</span>
                <span className="text-[13px] font-extrabold text-[#0F172A] leading-tight">
                  ชีวิตฉันตอนนี้
                </span>
              </div>
              <span className="text-[11px] text-slate-500 block leading-snug mt-0.5 line-clamp-2">
                {summary}
              </span>
            </div>
          </div>
          <span className="shrink-0 flex items-center gap-1 text-[11px] font-bold text-[#FF1A1A]">
            {plan ? 'ปรับ' : 'เริ่ม'}
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </button>
      </section>

      {dialogNode && (portalTarget ? createPortal(dialogNode, portalTarget) : dialogNode)}
    </>
  );
};
