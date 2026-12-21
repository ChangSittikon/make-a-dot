'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { EcosystemTool, HumanStateContext } from '@/lib/ecosystem-tools/types';
import { ALL_REGISTERED_TOOLS } from '@/lib/ecosystem-tools/tool-registry';
import {
  LifeIncome,
  LifePressure,
  LifeSituation,
  LifeTime,
  LIFE_INCOME_OPTIONS,
  LIFE_PRESSURE_OPTIONS,
  LIFE_TIME_OPTIONS,
  buildLifePlan,
  buildHumanContext,
  isCompleteSituation,
} from '@/lib/ecosystem-tools/life-triage';
import {
  ChevronRight,
  ChevronLeft,
  X,
  Compass,
  Check,
  Users,
} from 'lucide-react';

const STORAGE_KEY = 'mad.life-triage.v1';

interface LifeTriageToolProps {
  onContextChange: (next: HumanStateContext) => void;
  onSelectTool: (tool: EcosystemTool) => void;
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

    /* แก้ข้อต้นทางแล้วให้ถามข้อถัดไปใหม่ ไม่กระโดดไปผลลัพธ์ด้วยคำตอบเก่า */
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

  const summary = plan
    ? plan.headline
    : 'ตอบ 3 ข้อ รู้ว่าสัปดาห์นี้ควรเริ่มอะไร';

  return (
    <>
      {/* 01 — ทางเข้าด้วยชีวิตจริง ไม่ใช่แบบสำมะโน */}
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
              <span className="text-[10.5px] text-slate-500 block leading-snug mt-0.5 line-clamp-2">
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

      {isOpen && (
        <div
          className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 font-prompt"
          role="dialog"
          aria-modal="true"
          aria-label="ชีวิตฉันตอนนี้"
        >
          <div className="w-full max-w-xl bg-white border border-slate-900/10 rounded-[26px] max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <header className="px-4 py-3 border-b border-slate-900/10 flex items-center gap-2.5 bg-white shrink-0">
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
                  <span className="text-[10px] font-mono font-bold text-[#FF1A1A]">
                    {step === 3 ? '03' : `0${step + 1}`}/03
                  </span>
                  <h3 className="text-sm font-extrabold text-[#0F172A] leading-tight">
                    ชีวิตฉันตอนนี้
                  </h3>
                </div>
                <p className="text-[10px] text-slate-500 truncate">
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

            <main className="flex-1 overflow-y-auto p-4 space-y-4">
              {step === 0 && (
                <section className="space-y-2.5">
                  <div>
                    <span className="text-[9.5px] font-mono uppercase tracking-[0.14em] text-slate-500">
                      ข้อ 1 จาก 3
                    </span>
                    <h4 className="text-[15px] font-extrabold text-[#0F172A] leading-snug mt-0.5">
                      รายได้หลักตอนนี้มาจากไหน
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {LIFE_INCOME_OPTIONS.map((option, index) => (
                      <button
                        key={option.id}
                        type="button"
                        data-life-triage-option={option.id}
                        onClick={() => answer('income', option.id as LifeIncome)}
                        className="rounded-[18px] border border-slate-900/10 bg-white p-3 min-h-[56px] flex items-start gap-2.5 text-left transition-colors hover:border-slate-900/35 active:scale-[0.99]"
                      >
                        <span className="text-[10px] font-mono font-bold text-[#FF1A1A] tabular-nums mt-0.5">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[12px] font-bold text-[#0F172A] leading-snug">
                            {option.label}
                          </span>
                          <span className="block text-[10px] text-slate-500 mt-0.5">
                            {option.hint}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {step === 1 && (
                <section className="space-y-2.5">
                  <div>
                    <span className="text-[9.5px] font-mono uppercase tracking-[0.14em] text-slate-500">
                      ข้อ 2 จาก 3
                    </span>
                    <h4 className="text-[15px] font-extrabold text-[#0F172A] leading-snug mt-0.5">
                      เรื่องไหนหนักที่สุดในสัปดาห์นี้
                    </h4>
                  </div>
                  <div className="rounded-[20px] border border-slate-900/10 bg-white divide-y divide-slate-900/[0.07] overflow-hidden">
                    {LIFE_PRESSURE_OPTIONS.map((option, index) => (
                      <button
                        key={option.id}
                        type="button"
                        data-life-triage-option={option.id}
                        onClick={() => answer('pressure', option.id as LifePressure)}
                        className="w-full min-h-[52px] px-3.5 py-2.5 flex items-center gap-2.5 text-left transition-colors hover:bg-[#F8FAFC] active:scale-[0.995]"
                      >
                        <span className="text-[10px] font-mono font-bold text-[#FF1A1A] tabular-nums shrink-0">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[12px] font-bold text-[#0F172A] leading-snug min-w-0">
                          {option.label}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 ml-auto shrink-0" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {step === 2 && (
                <section className="space-y-2.5">
                  <div>
                    <span className="text-[9.5px] font-mono uppercase tracking-[0.14em] text-slate-500">
                      ข้อ 3 จาก 3
                    </span>
                    <h4 className="text-[15px] font-extrabold text-[#0F172A] leading-snug mt-0.5">
                      สัปดาห์นี้มีเวลาเรื่องนี้เท่าไร
                    </h4>
                  </div>
                  <div className="rounded-[20px] border border-slate-900/10 bg-white divide-y divide-slate-900/[0.07] overflow-hidden">
                    {LIFE_TIME_OPTIONS.map((option, index) => (
                      <button
                        key={option.id}
                        type="button"
                        data-life-triage-option={option.id}
                        onClick={() => answer('time', option.id as LifeTime)}
                        className="w-full min-h-[56px] px-3.5 py-2.5 flex items-center gap-2.5 text-left transition-colors hover:bg-[#F8FAFC] active:scale-[0.995]"
                      >
                        <span className="text-[10px] font-mono font-bold text-[#FF1A1A] tabular-nums shrink-0">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[12px] font-bold text-[#0F172A] leading-snug">
                          {option.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {step === 3 && plan && (
                <div data-life-triage-result className="space-y-3">
                  <section className="rounded-[22px] bg-white border border-slate-900/10 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9.5px] font-mono uppercase tracking-[0.14em] text-slate-500">
                        แผนเริ่มต้น 7 วัน
                      </span>
                      <span className="text-[9.5px] font-mono text-slate-400 tabular-nums">
                        {plan.totalMinutes} นาที
                      </span>
                    </div>
                    <p className="text-[10.5px] text-slate-500 mt-1">{plan.headline}</p>
                    <p className="text-sm font-extrabold text-[#0F172A] leading-snug mt-1">
                      เริ่มจากเรื่องเดียว: {plan.focus}
                    </p>
                  </section>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11.5px] font-extrabold text-[#0F172A]">
                        ทำ 3 อย่างนี้
                      </span>
                      <span className="text-[9px] font-mono text-slate-400">
                        แตะเพื่อติ๊ก
                      </span>
                    </div>
                    <div className="mt-1.5 rounded-[20px] border border-slate-900/10 bg-white divide-y divide-slate-900/[0.07] overflow-hidden">
                      {plan.steps.map((item, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => toggleStep(index)}
                          aria-pressed={checked[index]}
                          className="w-full min-h-[56px] px-3.5 py-2.5 flex items-start gap-2.5 text-left transition-colors hover:bg-[#F8FAFC]"
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                              checked[index]
                                ? 'bg-[#FF1A1A] border-[#FF1A1A] text-white'
                                : 'border-slate-900/20 text-transparent'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                          </span>
                          <span className="min-w-0">
                            <span
                              className={`block text-[12px] leading-snug ${
                                checked[index]
                                  ? 'line-through text-slate-500'
                                  : 'text-[#0F172A] font-medium'
                              }`}
                            >
                              {item.text}
                            </span>
                            <span className="block text-[9px] font-mono text-slate-400 mt-0.5">
                              {item.minutes} นาที
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {selectedTool && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        onSelectTool(selectedTool);
                      }}
                      data-life-triage-cta={selectedTool.id}
                      className="w-full min-h-[48px] rounded-[16px] bg-[#FF1A1A] text-white px-4 py-2.5 flex items-center justify-between gap-2 active:scale-[0.99]"
                    >
                      <span className="text-[12px] font-extrabold text-left leading-snug">
                        เปิด {selectedTool.title}
                      </span>
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    </button>
                  )}

                  <section className="rounded-[18px] border border-slate-900/10 bg-white p-3 space-y-2">
                    <p className="flex items-start gap-2 text-[11px] leading-snug">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#D97706] shrink-0" />
                      <span>
                        <span className="font-bold text-[#0F172A]">ระวัง:</span>{' '}
                        <span className="text-slate-600">{plan.avoid}</span>
                      </span>
                    </p>
                    <p className="flex items-start gap-2 text-[11px] leading-snug">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>
                        <span className="font-bold text-[#0F172A]">คุยกับ:</span>{' '}
                        <span className="text-slate-600">{plan.talkTo}</span>
                      </span>
                    </p>
                    <p className="text-[9.5px] text-slate-500 border-t border-slate-900/[0.07] pt-2 leading-relaxed">
                      {plan.timeNote}
                    </p>
                  </section>

                  <p className="text-[9px] text-slate-400 leading-relaxed">
                    เป็นแนวทางตั้งต้น ไม่ใช่คำแนะนำการเงินหรือกฎหมาย •
                    คำตอบถูกเก็บไว้ในเครื่องนี้เท่านั้น
                  </p>

                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="min-h-[44px] text-[11px] font-bold text-slate-500 hover:text-[#0F172A]"
                  >
                    แก้คำตอบ
                  </button>
                </div>
              )}

              {step < 3 && (
                <p className="text-[9.5px] text-slate-400">
                  เลือกแล้วไปข้อถัดไปอัตโนมัติ • ย้อนกลับได้ตลอด
                </p>
              )}
            </main>
          </div>
        </div>
      )}
    </>
  );
};
