'use client';

import React, { useState } from 'react';
import { EcosystemTool } from '@/lib/ecosystem-tools/types';
import {
  LifeIncome,
  LifePlan,
  LifePressure,
  LifeSituation,
  LifeTime,
  LIFE_INCOME_OPTIONS,
  LIFE_PRESSURE_OPTIONS,
  LIFE_TIME_OPTIONS,
} from '@/lib/ecosystem-tools/life-triage';
import { Check, ChevronDown, ChevronRight, Users } from 'lucide-react';

interface LifeTriageStepsProps {
  step: number;
  plan: LifePlan | null;
  checked: boolean[];
  selectedTool?: EcosystemTool;
  onAnswer: <K extends keyof LifeSituation>(key: K, value: LifeSituation[K]) => void;
  onToggleStep: (index: number) => void;
  onOpenTool: (tool: EcosystemTool) => void;
  onResetToStepZero: () => void;
}

export const LifeTriageSteps: React.FC<LifeTriageStepsProps> = ({
  step,
  plan,
  checked,
  selectedTool,
  onAnswer,
  onToggleStep,
  onOpenTool,
  onResetToStepZero,
}) => {
  const [showCautions, setShowCautions] = useState(false);

  if (step === 0) {
    return (
      <section className="space-y-3">
        <div>
          <span className="text-[10px] font-bold tracking-[0.1em] text-slate-500">
            ข้อ 1 จาก 3
          </span>
          <h4 className="text-[16px] font-extrabold text-[#0F172A] leading-snug mt-0.5">
            รายได้หลักตอนนี้มาจากไหน
          </h4>
        </div>
        <div className="rounded-[20px] border border-slate-900/10 bg-white divide-y divide-slate-900/[0.07] overflow-hidden">
          {LIFE_INCOME_OPTIONS.map((option, index) => (
            <button
              key={option.id}
              type="button"
              data-life-triage-option={option.id}
              onClick={() => onAnswer('income', option.id as LifeIncome)}
              className="w-full min-h-[56px] px-3.5 py-3 flex items-center gap-3 text-left transition-colors hover:bg-[#F8FAFC] active:scale-[0.995]"
            >
              <span className="text-[10.5px] font-mono font-bold text-[#FF1A1A] tabular-nums shrink-0">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-bold text-[#0F172A] leading-snug">
                  {option.label}
                </span>
                <span className="block text-[11px] text-slate-500 mt-0.5">
                  {option.hint}
                </span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
            </button>
          ))}
        </div>
        <p className="text-[10.5px] text-slate-500">
          เลือกแล้วไปข้อถัดไปทันที ย้อนกลับแก้ได้ตลอด
        </p>
      </section>
    );
  }

  if (step === 1) {
    return (
      <section className="space-y-3">
        <div>
          <span className="text-[10px] font-bold tracking-[0.1em] text-slate-500">
            ข้อ 2 จาก 3
          </span>
          <h4 className="text-[16px] font-extrabold text-[#0F172A] leading-snug mt-0.5">
            เรื่องไหนหนักที่สุดในสัปดาห์นี้
          </h4>
        </div>
        <div className="rounded-[20px] border border-slate-900/10 bg-white divide-y divide-slate-900/[0.07] overflow-hidden">
          {LIFE_PRESSURE_OPTIONS.map((option, index) => (
            <button
              key={option.id}
              type="button"
              data-life-triage-option={option.id}
              onClick={() => onAnswer('pressure', option.id as LifePressure)}
              className="w-full min-h-[54px] px-3.5 py-3 flex items-center gap-3 text-left transition-colors hover:bg-[#F8FAFC] active:scale-[0.995]"
            >
              <span className="text-[10.5px] font-mono font-bold text-[#FF1A1A] tabular-nums shrink-0">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="text-[13px] font-bold text-[#0F172A] leading-snug min-w-0 flex-1">
                {option.label}
              </span>
              <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
            </button>
          ))}
        </div>
        <p className="text-[10.5px] text-slate-500">
          เลือกแล้วไปข้อถัดไปทันที ย้อนกลับแก้ได้ตลอด
        </p>
      </section>
    );
  }

  if (step === 2) {
    return (
      <section className="space-y-3">
        <div>
          <span className="text-[10px] font-bold tracking-[0.1em] text-slate-500">
            ข้อ 3 จาก 3
          </span>
          <h4 className="text-[16px] font-extrabold text-[#0F172A] leading-snug mt-0.5">
            สัปดาห์นี้มีเวลาเรื่องนี้เท่าไร
          </h4>
        </div>
        <div className="rounded-[20px] border border-slate-900/10 bg-white divide-y divide-slate-900/[0.07] overflow-hidden">
          {LIFE_TIME_OPTIONS.map((option, index) => (
            <button
              key={option.id}
              type="button"
              data-life-triage-option={option.id}
              onClick={() => onAnswer('time', option.id as LifeTime)}
              className="w-full min-h-[56px] px-3.5 py-3 flex items-center gap-3 text-left transition-colors hover:bg-[#F8FAFC] active:scale-[0.995]"
            >
              <span className="text-[10.5px] font-mono font-bold text-[#FF1A1A] tabular-nums shrink-0">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="text-[13px] font-bold text-[#0F172A] leading-snug flex-1">
                {option.label}
              </span>
              <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
            </button>
          ))}
        </div>
        <p className="text-[10.5px] text-slate-500">
          เลือกแล้วแสดงแผน 7 วันทันที
        </p>
      </section>
    );
  }

  if (!plan) return null;

  return (
    <div data-life-triage-result className="space-y-3">
      <section className="rounded-[22px] bg-white border border-slate-900/10 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold tracking-[0.1em] text-slate-500">
            แผนเริ่มต้น 7 วัน
          </span>
          <span className="text-[10.5px] font-mono font-bold text-slate-600 tabular-nums">
            รวม {plan.totalMinutes} นาที
          </span>
        </div>
        <p className="text-[11px] text-slate-500 mt-1">{plan.headline}</p>
        <p className="text-[15px] font-extrabold text-[#0F172A] leading-snug mt-1">
          เริ่มจากเรื่องเดียว: {plan.focus}
        </p>
      </section>

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-2 px-0.5">
          <span className="text-xs font-extrabold text-[#0F172A]">
            ทำ 3 อย่างนี้
          </span>
          <span className="text-[10px] text-slate-500">แตะเพื่อติ๊ก</span>
        </div>
        <div className="rounded-[20px] border border-slate-900/10 bg-white divide-y divide-slate-900/[0.07] overflow-hidden">
          {plan.steps.map((item, index) => (
            <button
              key={index}
              type="button"
              onClick={() => onToggleStep(index)}
              aria-pressed={checked[index]}
              className="w-full min-h-[54px] px-3.5 py-3 flex items-start gap-2.5 text-left transition-colors hover:bg-[#F8FAFC]"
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
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-[12.5px] leading-snug ${
                    checked[index]
                      ? 'line-through text-slate-500'
                      : 'text-[#0F172A] font-medium'
                  }`}
                >
                  {item.text}
                </span>
                <span className="block text-[10px] font-mono text-slate-500 mt-0.5 tabular-nums">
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
          onClick={() => onOpenTool(selectedTool)}
          data-life-triage-cta={selectedTool.id}
          className="w-full min-h-[46px] rounded-[16px] bg-[#FF1A1A] hover:bg-red-600 text-white px-4 py-2.5 flex items-center justify-between gap-2 active:scale-[0.99] transition-colors"
        >
          <span className="text-[12.5px] font-extrabold text-left leading-snug">
            เปิด {selectedTool.title}
          </span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      )}

      <section className="rounded-[20px] border border-slate-900/10 bg-white overflow-hidden">
        <button
          type="button"
          aria-expanded={showCautions}
          onClick={() => setShowCautions((prev) => !prev)}
          className="w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB]"
        >
          <span className="text-xs font-bold text-[#0F172A]">
            ดูข้อควรระวัง คนที่ควรคุย และหมายเหตุ
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
              showCautions ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>

        {showCautions && (
          <div className="px-3.5 pb-3.5 pt-2.5 border-t border-slate-900/[0.07] space-y-2.5">
            <p className="flex items-start gap-2 text-[11.5px] leading-snug">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#D97706] shrink-0" />
              <span>
                <span className="font-bold text-[#0F172A]">ระวัง:</span>{' '}
                <span className="text-slate-600">{plan.avoid}</span>
              </span>
            </p>
            <p className="flex items-start gap-2 text-[11.5px] leading-snug">
              <Users className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
              <span>
                <span className="font-bold text-[#0F172A]">คุยกับ:</span>{' '}
                <span className="text-slate-600">{plan.talkTo}</span>
              </span>
            </p>
            <p className="text-[11px] text-slate-600 border-t border-slate-900/[0.07] pt-2 leading-relaxed">
              {plan.timeNote}
            </p>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              เป็นแนวทางตั้งต้น ไม่ใช่คำแนะนำการเงินหรือกฎหมาย คำตอบถูกเก็บไว้ในเครื่องนี้เท่านั้น
            </p>
          </div>
        )}
      </section>

      <button
        type="button"
        onClick={onResetToStepZero}
        className="min-h-[40px] px-2 text-xs font-bold text-slate-600 hover:text-[#0F172A]"
      >
        แก้คำตอบใหม่
      </button>
    </div>
  );
};
