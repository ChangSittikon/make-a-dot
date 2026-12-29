'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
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
  ForeignWorkerHrCalculator,
  LegalZoningVoCalculator,
  JitLogisticsCalculator,
  ScurveExecutiveCalculator,
} from './calculators/ConstructionCalculators';
import { LiveBoqPriceLockCalculator } from './calculators/LiveBoqPriceLockCalculator';
import { LiveProgressBillingCalculator } from './calculators/LiveProgressBillingCalculator';
import { LiveDefectTriageCalculator } from './calculators/LiveDefectTriageCalculator';
import { OmniBuildPluginView } from './calculators/OmniBuildPluginView';
import { ToolActionBridgeFooter } from './ToolActionBridgeFooter';
import {
  PLAIN_TOOL_HEADER,
  ToolMoreDetailsAccordion,
} from './ToolMoreDetailsAccordion';
import { CheckCircle2, X } from 'lucide-react';

interface ToolInteractiveModalProps {
  tool: EcosystemTool | null;
  context: HumanStateContext;
  isPcMode?: boolean;
  onJumpToCapital?: () => void;
  onClose: () => void;
}

export const ToolInteractiveModal: React.FC<ToolInteractiveModalProps> = ({
  tool,
  context,
  isPcMode = false,
  onJumpToCapital,
  onClose,
}) => {
  const [approvedToolId, setApprovedToolId] = useState<string | null>(null);
  const [showMoreDetails, setShowMoreDetails] = useState<boolean>(false);

  if (!tool) return null;

  const isDirectorApproved = approvedToolId === tool.id;
  const versionTag = isDirectorApproved
    ? 'v1.1 (ส่งขอรับรองแล้ว)'
    : tool.version || 'v1.0';
  const plainHeader = tool.calculatorType
    ? PLAIN_TOOL_HEADER[tool.calculatorType]
    : undefined;
  const headerTitle = plainHeader?.title || tool.title || tool.name || '';
  const headerSubtitle = plainHeader?.subtitle || tool.categoryLabel;

  const handleClose = () => {
    setShowMoreDetails(false);
    onClose();
  };

  const handleApproveDirector = () => {
    if (tool.id) setApprovedToolId(tool.id);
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
      case 'BOQ_PRICE_LOCK': return <LiveBoqPriceLockCalculator />;
      case 'PROGRESS_BILLING': return <LiveProgressBillingCalculator />;
      case 'FOREIGN_WORKER_HR': return <ForeignWorkerHrCalculator />;
      case 'LEGAL_ZONING_VO': return <LegalZoningVoCalculator />;
      case 'JIT_LOGISTICS_WASTE': return <JitLogisticsCalculator />;
      case 'DEFECT_TRIAGE': return <LiveDefectTriageCalculator />;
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

  const sheetNode = (
    <div
      className={`absolute inset-0 z-[120] bg-slate-900/45 backdrop-blur-[2px] flex flex-col font-prompt ${
        isPcMode ? 'items-center justify-center p-4' : 'items-center justify-end pt-8'
      }`}
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={headerTitle}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[430px] bg-white border border-slate-900/10 flex flex-col shadow-2xl overflow-hidden animate-slide-up ${
          isPcMode
            ? 'rounded-[26px] max-h-[90%]'
            : 'rounded-t-[26px] max-h-full'
        }`}
      >
        <header className="px-4 pt-2.5 pb-3 border-b border-slate-900/10 bg-white shrink-0 z-20">
          {!isPcMode && (
            <div
              aria-hidden="true"
              className="w-9 h-1 rounded-full bg-slate-900/15 mx-auto mb-2.5"
            />
          )}
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-[15px] font-extrabold text-[#0F172A] leading-snug truncate">
                {headerTitle}
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                {headerSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="ปิดหน้าต่าง"
              className="w-10 h-10 rounded-full border border-slate-900/10 flex items-center justify-center text-slate-600 hover:border-slate-900/35 hover:text-[#0F172A] shrink-0 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 space-y-3 bg-[#FAFAFB]">
          {renderCalculator()}

          <ToolMoreDetailsAccordion
            tool={tool}
            context={context}
            versionTag={versionTag}
            expanded={showMoreDetails}
            onToggle={() => setShowMoreDetails((prev) => !prev)}
            isDirectorApproved={isDirectorApproved}
            onApproveDirector={handleApproveDirector}
          />
        </main>

        <ToolActionBridgeFooter
          tool={tool}
          onJumpToCapital={onJumpToCapital}
          onClose={handleClose}
        />
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    const frameId = isPcMode ? 'ecosystem-pc-frame' : 'ecosystem-mobile-frame';
    const frameEl = document.getElementById(frameId);
    if (frameEl) {
      return createPortal(sheetNode, frameEl);
    }
  }

  return sheetNode;
};
