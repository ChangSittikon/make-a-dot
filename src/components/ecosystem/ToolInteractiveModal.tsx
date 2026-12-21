'use client';

import React, { useEffect, useState } from 'react';
import { EcosystemTool, HumanStateContext } from '@/lib/ecosystem-tools/types';
import {
  HiddenNodesCalculator,
  Monetization6AxisCalculator,
  CognitiveBoardView,
  OntologyRouterCalculator,
  CapTableCalculator,
  PiiGuardrailMasker,
} from './calculators/HighlightCalculators';
import {
  TcoBatnaCalculator,
  FinanceTaxCalculator,
  ParetoTimeCalculator,
  ContractRedlineChecklist,
  PyramidPitchGenerator,
  AntiPhishingShield,
  UltradianBurnoutTimer,
  ReskillSprintTracker,
} from './calculators/UniversalCalculators';
import {
  FeasibilityGdvCalculator,
  BoqPriceLockCalculator,
  ProgressBillingCalculator,
  ForeignWorkerHrCalculator,
  LegalZoningVoCalculator,
  JitLogisticsCalculator,
  DefectTriageCalculator,
  ScurveExecutiveCalculator,
} from './calculators/ConstructionCalculators';
import { OmniBuildPluginView } from './calculators/OmniBuildPluginView';
import {
  ToolActionBridgeFooter,
  ToolHitlGovernanceBox,
} from './ToolActionBridgeFooter';
import { X, CheckCircle2, Flame, UserCheck, Sparkles } from 'lucide-react';

interface ToolInteractiveModalProps {
  tool: EcosystemTool | null;
  context: HumanStateContext;
  onJumpToCapital?: () => void;
  onClose: () => void;
}

export const ToolInteractiveModal: React.FC<ToolInteractiveModalProps> = ({
  tool,
  context,
  onJumpToCapital,
  onClose,
}) => {
  const [isDirectorApproved, setIsDirectorApproved] = useState(false);
  const [versionTag, setVersionTag] = useState(tool?.version || 'v1.0');

  useEffect(() => {
    setIsDirectorApproved(false);
    setVersionTag(tool?.version || 'v1.0');
  }, [tool?.id, tool?.version]);

  if (!tool) return null;

  const handleApproveDirector = () => {
    setIsDirectorApproved(true);
    setVersionTag('v1.1 (DIRECTOR SIGNED)');
  };

  const renderCalculator = () => {
    switch (tool.calculatorType) {
      case 'OMNIBUILD_5D_PLUGIN': return <OmniBuildPluginView />;
      case 'HIDDEN_NODES': return <HiddenNodesCalculator />;
      case 'MONETIZATION_6AXIS': return <Monetization6AxisCalculator />;
      case 'COGNITIVE_BOARD': return <CognitiveBoardView />;
      case 'ONTOLOGY_ROUTER': return <OntologyRouterCalculator />;
      case 'CAP_TABLE': return <CapTableCalculator />;
      case 'PII_GUARDRAIL': return <PiiGuardrailMasker />;
      case 'TCO_BATNA': return <TcoBatnaCalculator />;
      case 'FINANCE_TAX_VAT': return <FinanceTaxCalculator />;
      case 'PARETO_TIME': return <ParetoTimeCalculator />;
      case 'CONTRACT_REDLINE': return <ContractRedlineChecklist />;
      case 'PYRAMID_PITCH': return <PyramidPitchGenerator />;
      case 'ANTI_PHISHING': return <AntiPhishingShield />;
      case 'ULTRADIAN_BURNOUT': return <UltradianBurnoutTimer />;
      case 'RESKILL_30DAY': return <ReskillSprintTracker />;
      case 'FEASIBILITY_GDV': return <FeasibilityGdvCalculator />;
      case 'BOQ_PRICE_LOCK': return <BoqPriceLockCalculator />;
      case 'PROGRESS_BILLING': return <ProgressBillingCalculator />;
      case 'FOREIGN_WORKER_HR': return <ForeignWorkerHrCalculator />;
      case 'LEGAL_ZONING_VO': return <LegalZoningVoCalculator />;
      case 'JIT_LOGISTICS_WASTE': return <JitLogisticsCalculator />;
      case 'DEFECT_TRIAGE': return <DefectTriageCalculator />;
      case 'SCURVE_EXECUTIVE': return <ScurveExecutiveCalculator />;
      default:
        return (
          <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-2">
            <span className="text-xs font-bold text-[#0F172A] block">
              ขั้นตอนปฏิบัติการหน้างาน
            </span>
            <ul className="divide-y divide-slate-900/[0.07] text-xs text-slate-700">
              {tool.actionChecklist.map((act, i) => (
                <li key={i} className="py-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>
        );
    }
  };

  const currentD1Advice =
    tool.adaptationD1[context.activeD1] || tool.adaptationD1['D1.1'] || '';

  return (
    <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 font-prompt">
      <div className="w-full max-w-2xl bg-white border border-slate-900/10 rounded-[26px] max-h-[86vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Sticky Header (No Solid Black Block) */}
        <header className="px-5 py-4 border-b border-slate-900/10 flex items-center justify-between bg-white sticky top-0 z-20 gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded-md border border-slate-900/15 text-[#0F172A] shrink-0 mt-0.5">
              {tool.code}
            </span>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug">
                {tool.name || tool.title}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                <span className="text-[10px] text-slate-500 font-mono">{versionTag}</span>
                <span className="text-[10px] text-slate-400">• {tool.categoryLabel}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-9 h-9 rounded-full border border-slate-900/10 flex items-center justify-center text-slate-600 hover:border-slate-900/35 hover:text-[#0F172A] shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Scrollable Modal Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* (A) Context-First Adaptation Card (Clean White + 1px Hairline, No Muddy Pink) */}
          <section className="rounded-[22px] bg-[#FAFAFB] border border-slate-900/10 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-bold text-[#0F172A] flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-[#FF1A1A]" />
                แนวทางปรับใช้ตามสถานะของคุณตอนนี้
              </span>
              {context.isStressAlert && (
                <span className="text-[9.5px] font-mono font-bold text-[#FF1A1A] flex items-center gap-1">
                  <Flame className="w-3 h-3" /> โหมดด่วน 90 นาที
                </span>
              )}
            </div>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {currentD1Advice}
            </p>
            {context.isStressAlert && (
              <div className="pt-2 border-t border-slate-900/[0.07] text-[11.5px] font-bold text-[#FF1A1A] flex items-start gap-1.5">
                <Flame className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>ลงมือด่วนใน 90 นาที: {tool.stressAdvice}</span>
              </div>
            )}
          </section>

          {/* (B) Interactive Calculator or Plugin Engine */}
          <section className="space-y-2">
            <span className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider block">
              เครื่องมือคำนวณและจำลองผลลัพธ์
            </span>
            {renderCalculator()}
          </section>

          {/* (C) 6-Axis Monetization Note */}
          <section className="rounded-[22px] bg-[#FAFAFB] border border-slate-900/10 p-3.5 space-y-1">
            <span className="text-[10.5px] font-bold text-[#0F172A] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#059669]" />
              ต่อยอดสร้างรายได้จริงใน 24 ชั่วโมง (สมการ 6 แกน)
            </span>
            <p className="text-xs text-slate-600 leading-relaxed">
              นำผลคำนวณหรือรายการตรวจรับนี้ไปตั้งโจทย์หาทีมร่วมทำ เสนอรับงานตรวจสเปก หรือส่งเข้าแท็บทำทุนเพื่อแบ่งหุ้นลงแรงได้ทันที
            </p>
          </section>

          {/* (D) Tier 2 / Tier 4 Governance */}
          <ToolHitlGovernanceBox
            isDirectorApproved={isDirectorApproved}
            onApproveDirector={handleApproveDirector}
          />
        </main>

        {/* Sticky Action Bridge Footer — Solves Dead-end Modal */}
        <ToolActionBridgeFooter
          tool={tool}
          onJumpToCapital={onJumpToCapital}
          onClose={onClose}
        />
      </div>
    </div>
  );
};
