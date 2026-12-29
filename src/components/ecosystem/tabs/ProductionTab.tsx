'use client';

import React, { useState, useEffect } from 'react';
import { PIPELINE_TABS } from '../pipelineConstants';
import { NongDot } from '@/components/flow/NongDot';
import {
  ArrowLeft,
  Sparkles,
  Key,
  CheckCircle2,
  Loader2,
  ExternalLink,
  Compass,
  Search,
} from 'lucide-react';
import { SixAxisCompass } from '../production/SixAxisCompass';
import {
  ProductChain,
  SupplyChainNode,
  MicroOpportunity,
  ChainSource,
} from '../production/types';
import { SEED_CHAINS } from '../production/seed';
import { ActionKind } from '../production/OppCard';
import { generateProductChain } from '../production/aiGenerator';
import { getCachedChain, loadApiKey, saveApiKey } from '../production/storage';
import { flattenOpps } from '../production/schema';
import {
  CrossTabBridgePayload,
  mapSectorToIndustryId,
} from '../production/crossTabBridge';
import { StepIdentity } from '../production/StepIdentity';
import { StepChain } from '../production/StepChain';
import { StepOpportunities } from '../production/StepOpportunities';
import { StepSimulator } from '../production/StepSimulator';
import { StepWeapons } from '../production/StepWeapons';
import { StepConnect } from '../production/StepConnect';
import { StepRoadmap } from '../production/StepRoadmap';
import { HiddenNodesScannerModal } from '../production/HiddenNodesScannerModal';
import { ProductionGeneratingModal, ProductionApiKeyModal } from './ProductionTabModals';
import { AxisPlanData, MonetizationAxisId } from '@/lib/career-core';

interface ProductionTabProps {
  selectedIndustryId?: string;
  selectedSubIndustryId?: string;
  selectedSegmentId?: string;
  onSelectIndustry?: (indId: string) => void;
  onSelectSubIndustry?: (subId: string) => void;
  onSelectSegment?: (segId: string) => void;
  onNavigateMainTab?: (tab: string) => void;
  onCrossTabAction?: (payload: CrossTabBridgePayload) => void;
  initialChain?: ProductChain | null;
  initialStep?: number;
}

const STEP_META: Record<
  number,
  { code: string; title: string; subtitle: string; icon: string }
> = {
  1: { code: '01', title: 'หาตัวตน', subtitle: 'ค้นหาสินค้าและจุดยืน', icon: 'fa-solid fa-compass' },
  2: { code: '02', title: 'ผ่าสายพาน', subtitle: 'ผังห่วงโซ่คุณค่า 5 โหนด', icon: 'fa-solid fa-sitemap' },
  3: { code: '03', title: 'ชี้จุดแทรก', subtitle: 'ส่วนต่างสูง & จุดไฟเขียว', icon: 'fa-solid fa-bullseye' },
  4: { code: '04', title: 'ลองคำนวณ', subtitle: 'จำลองกำไร & จุดคุ้มทุน', icon: 'fa-solid fa-calculator' },
  5: { code: '05', title: 'เช็กอาวุธ', subtitle: 'อุปกรณ์ สกิล และใบอนุญาต', icon: 'fa-solid fa-shield-halved' },
  6: { code: '06', title: 'เชื่อมดอท', subtitle: 'รวมล็อตผลิต ทะลวงขั้นต่ำ', icon: 'fa-solid fa-handshake' },
  7: { code: '07', title: 'แผนปฏิบัติการ', subtitle: 'ตาราง Action Plan 30-60-90 วัน', icon: 'fa-solid fa-list-check' },
  8: { code: '08', title: 'จับคู่ซัพพลายเออร์', subtitle: 'ระบบแมตชิ่งโรงงานและวัตถุดิบ', icon: 'fa-solid fa-truck-ramp-box' },
  9: { code: '09', title: 'ทดสอบตลาด', subtitle: 'ปล่อย MVP และฟีดแบ็กลูกค้า', icon: 'fa-solid fa-vial' },
  10: { code: '10', title: 'ตั้งราคาและวางขาย', subtitle: 'กลยุทธ์ราคา & ช่องทางกระจาย', icon: 'fa-solid fa-tags' },
  11: { code: '11', title: 'ขยายสเกลและส่งออก', subtitle: 'ขยายกำลังผลิต & ตลาดต่างประเทศ', icon: 'fa-solid fa-chart-line' },
  12: { code: '12', title: 'สรุปผลและต่อยอด', subtitle: 'Dashboard ภาพรวม & แผนขั้นต่อไป', icon: 'fa-solid fa-award' },
};

export const ProductionTab: React.FC<ProductionTabProps> = ({
  onNavigateMainTab,
  onCrossTabAction,
  onSelectIndustry,
  onSelectSubIndustry,
  onSelectSegment,
  initialChain,
  initialStep,
}) => {
  const [activeStep, setActiveStep] = useState<number>(initialStep || 1);
  const [selectedChain, setSelectedChain] = useState<ProductChain>(
    initialChain || SEED_CHAINS.coffee
  );
  const [chainSource, setChainSource] = useState<ChainSource>('SEED');
  const [selectedOppKey, setSelectedOppKey] = useState<string>('');
  const [showScannerModal, setShowScannerModal] = useState<boolean>(false);
  const [showTopCompass, setShowTopCompass] = useState<boolean>(false);
  const [scannedLifeCapital, setScannedLifeCapital] = useState<{
    totalValuationThb: number;
    sweatThb: number;
    equipThb: number;
    venueThb: number;
    ipThb: number;
    selectedNodeIds: string[];
  } | null>(null);

  // AI Generation Loading State
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingName, setGeneratingName] = useState('');
  const [generatingPhase, setGeneratingPhase] = useState(1);

  // API Key modal
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');

  useEffect(() => {
    setApiKeyInput(loadApiKey());
    fetch('/api/production/chains').catch(() => {});
  }, []);

  useEffect(() => {
    if (initialChain) {
      setSelectedChain(initialChain);
    }
    if (initialStep && initialStep >= 1 && initialStep <= 12) {
      setActiveStep(initialStep);
    }
  }, [initialChain, initialStep]);


  const handleSaveApiKey = () => {
    saveApiKey(apiKeyInput);
    setShowKeyModal(false);
  };

  // Resolve active node & opportunity fallback
  const resolveContextNodeAndOpp = (
    oppOverride?: MicroOpportunity,
    nodeOverride?: SupplyChainNode
  ): { node: SupplyChainNode; opp: MicroOpportunity; key: string } => {
    const flat = flattenOpps(selectedChain);
    if (nodeOverride && oppOverride) {
      const found = flat.find(
        (f) =>
          f.node.node_order === nodeOverride.node_order &&
          f.opp.model_name === oppOverride.model_name
      );
      return {
        node: nodeOverride,
        opp: oppOverride,
        key: found?.key || `${nodeOverride.node_order}-0`,
      };
    }

    const matched =
      flat.find((f) => f.key === selectedOppKey) ||
      flat[0] || {
        node: selectedChain.supply_chain_nodes[0],
        opp: selectedChain.supply_chain_nodes[0].micro_opportunities[0],
        key: '1-0',
      };

    return {
      node: nodeOverride || matched.node,
      opp: oppOverride || matched.opp,
      key: matched.key,
    };
  };

  // Trigger Cross-Tab Deep Integration
  const triggerCrossTab = (
    targetTab: 'CAPITAL' | 'LOCAL',
    oppOverride?: MicroOpportunity,
    nodeOverride?: SupplyChainNode,
    customCashThb?: number,
    bridgeOverrides?: {
      scannerData?: {
        totalValuationThb: number;
        sweatThb: number;
        equipThb: number;
        venueThb: number;
        ipThb: number;
        selectedNodeIds: string[];
      } | null;
      selectedAxisId?: MonetizationAxisId;
      selectedAxisTitle?: string;
    }
  ) => {
    const { node, opp, key } = resolveContextNodeAndOpp(oppOverride, nodeOverride);
    setSelectedOppKey(key);

    const capData = bridgeOverrides?.scannerData !== undefined ? bridgeOverrides.scannerData : scannedLifeCapital;

    if (onCrossTabAction) {
      onCrossTabAction({
        targetTab,
        timestamp: Date.now(),
        chain: selectedChain,
        node,
        opp,
        oppKey: key,
        customCashThb,
        hiddenNodesValuationThb: capData?.totalValuationThb,
        hiddenNodesSweatThb: capData?.sweatThb,
        hiddenNodesEquipThb: capData?.equipThb,
        hiddenNodesVenueThb: capData?.venueThb,
        selectedNodeIds: capData?.selectedNodeIds,
        selectedAxisId: bridgeOverrides?.selectedAxisId,
        selectedAxisTitle: bridgeOverrides?.selectedAxisTitle,
      });
    } else {
      onNavigateMainTab?.(targetTab);
    }
  };

  // Helper to match known seed products
  const findSeed = (query: string): ProductChain | null => {
    const q = query.toLowerCase().trim();
    if (q.includes('กาแฟ') || q.includes('coffee') || q.includes('อาราบิก้า')) {
      return SEED_CHAINS.coffee;
    }
    if (q.includes('โซลาร์') || q.includes('solar') || q.includes('หลังคา')) {
      return SEED_CHAINS.solar;
    }
    if (
      q.includes('สกินแคร์') ||
      q.includes('ครีม') ||
      q.includes('เซรั่ม') ||
      q.includes('skincare')
    ) {
      return SEED_CHAINS.skincare;
    }
    if (q.includes('ทุเรียน') || q.includes('durian') || q.includes('ผลไม้')) {
      return SEED_CHAINS.durian;
    }
    if (
      q.includes('เครื่องหอม') ||
      q.includes('น้ำหอม') ||
      q.includes('ก้านไม้หอม') ||
      q.includes('diffuser') ||
      q.includes('เทียนหอม') ||
      q.includes('aroma')
    ) {
      return SEED_CHAINS.aroma;
    }
    return null;
  };

  // Triggered when a product is selected anywhere in Step 01
  const handleSelectProduct = async (
    productName: string,
    sectorId?: string,
    subCategoryName?: string
  ) => {
    const seed = findSeed(productName);
    if (seed) {
      setSelectedChain(seed);
      setChainSource('SEED');
      setActiveStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const cached = getCachedChain(productName);
    if (cached) {
      setSelectedChain(cached);
      setChainSource('CACHE');
      setActiveStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void generateProductChain(productName, {
        sectorId,
        subName: subCategoryName,
      });
      return;
    }

    setIsGenerating(true);
    setGeneratingName(productName);
    setGeneratingPhase(1);

    const timer1 = setTimeout(() => setGeneratingPhase(2), 700);
    const timer2 = setTimeout(() => setGeneratingPhase(3), 1400);
    const timer3 = setTimeout(() => setGeneratingPhase(4), 2100);

    try {
      const res = await generateProductChain(productName, {
        sectorId,
        subName: subCategoryName,
      });
      setSelectedChain(res.chain);
      setChainSource(res.source);
      setActiveStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Failed to generate product chain:', err);
    } finally {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      setIsGenerating(false);
    }
  };

  // Action link router
  const handleAction = (url: string) => {
    if (!url) return;
    if (url.includes('tab=capital') || url.includes('ทำทุน') || url.includes('ระดมทุน') || url.includes('ทุน')) {
      triggerCrossTab('CAPITAL');
    } else if (
      url.includes('tab=nearby') ||
      url.includes('tab=local') ||
      url.includes('ทำใกล้') ||
      url.includes('ใกล้บ้าน') ||
      url.includes('โรงงาน') ||
      url.includes('ซัพพลายเออร์')
    ) {
      triggerCrossTab('LOCAL');
    } else if (url.includes('step=4') || url.includes('คำนวณ')) {
      setActiveStep(4);
    } else if (url.includes('step=5') || url.includes('อาวุธ')) {
      setActiveStep(5);
    } else if (url.includes('step=6') || url.includes('เชื่อมดอท')) {
      setActiveStep(6);
    } else {
      triggerCrossTab('LOCAL');
    }
  };

  const handleActionKind = (
    k: ActionKind,
    opp?: MicroOpportunity,
    node?: SupplyChainNode,
    customCashThb?: number
  ) => {
    if (k === 'SCANNER') {
      setShowScannerModal(true);
      return;
    }
    if (k === 'CAPITAL') triggerCrossTab('CAPITAL', opp, node, customCashThb);
    else if (k === 'LOCAL') triggerCrossTab('LOCAL', opp, node, customCashThb);
    else if (k === 'CONNECT') setActiveStep(6);
    else if (k === 'SIMULATE') setActiveStep(4);
    else if (k === 'WEAPONS') setActiveStep(5);
  };

  const handleNavigateTabString = (tabName: string) => {
    if (tabName === 'ทำทุน') triggerCrossTab('CAPITAL');
    else if (tabName === 'ทำใกล้') triggerCrossTab('LOCAL');
    else if (tabName === 'ทำเมือง') onNavigateMainTab?.('CITY');
    else if (tabName === 'ประมวลผล') onNavigateMainTab?.('PROCESS');
  };

  const stepMeta = STEP_META[activeStep] || STEP_META[1];

  return (
    <div className="flex-1 flex w-full h-full font-prompt bg-white dark:bg-[#12141a] overflow-hidden">
      {/* Left Sidebar (12 Pipeline Steps) */}
      <div className="w-[56px] sm:w-[62px] shrink-0 bg-[#f8f9fa] dark:bg-[#16181f] overflow-y-auto pb-24 border-r border-gray-150 dark:border-gray-800/80 scrollbar-none flex flex-col">
        {PIPELINE_TABS.map((tab) => {
          const isActive = activeStep === tab.id;
          const isStep1 = tab.id === 1;
          const meta = STEP_META[tab.id];

          return (
            <button
              key={tab.id}
              onClick={() => setActiveStep(tab.id)}
              className={`w-full flex flex-col items-center justify-center border-l-[3px] transition-all text-center relative ${
                isStep1 ? 'py-2 px-0.5 min-h-[58px]' : 'py-3 px-0.5 min-h-[44px]'
              } ${
                isActive
                  ? 'border-[#E53935] bg-white dark:bg-[#12141a] text-[#E53935] font-bold shadow-2xs'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:bg-gray-100/70 dark:hover:bg-[#1e2129] hover:text-gray-700 dark:hover:text-gray-300'
              }`}
              title={`${meta.code}: ${meta.title} (${meta.subtitle})`}
            >
              {isStep1 ? (
                <>
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center mb-0.5 text-[10px] transition-colors ${
                      isActive
                        ? 'bg-red-50 text-[#E53935] dark:bg-red-950/50'
                        : 'bg-gray-200/60 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    <i className={tab.icon}></i>
                  </span>
                  <span className="text-[8px] font-mono leading-none text-gray-400 dark:text-gray-500 mb-0.5">
                    {tab.code}
                  </span>
                  <span
                    className={`text-[8px] sm:text-[8.5px] leading-[1.15] px-0.5 line-clamp-2 ${
                      isActive ? 'text-[#E53935] font-bold' : ''
                    }`}
                  >
                    หาตัวตน
                  </span>
                </>
              ) : (
                <span
                  className={`font-mono transition-all ${
                    isActive
                      ? 'text-xs sm:text-[13px] font-black text-[#E53935] scale-110'
                      : 'text-xs sm:text-[11.5px] font-bold text-gray-400 dark:text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.code}
                </span>
              )}
            </button>
          );
        })}

        {/* Quick Launchers for v7.5 Monetization Engine */}
        <div className="pt-2 mt-auto border-t border-gray-200 dark:border-zinc-800 space-y-1.5 px-1 pb-4 shrink-0">
          <button
            type="button"
            onClick={() => setShowScannerModal(true)}
            className="w-full py-1.5 px-0.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white hover:opacity-90 flex flex-col items-center justify-center text-center transition-all shadow-2xs active:scale-95 cursor-pointer"
            title="สแกนหาทุนชีวิตแฝง (0 บาท)"
          >
            <span className="text-[12px]">🔍</span>
            <span className="text-[7.5px] font-bold leading-tight mt-0.5">ทุนแฝง</span>
          </button>
          <button
            type="button"
            onClick={() => setShowTopCompass((v) => !v)}
            className="w-full py-1.5 px-0.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-90 flex flex-col items-center justify-center text-center transition-all shadow-2xs active:scale-95 cursor-pointer"
            title="สมการทำเงิน 6 แกน"
          >
            <span className="text-[12px]">🧭</span>
            <span className="text-[7.5px] font-bold leading-tight mt-0.5">6 แกน</span>
          </button>
        </div>
      </div>

      {/* Right Content Area: Active Step Deep-Dive */}
      <div className="flex-1 min-w-0 overflow-y-auto pb-24 bg-white dark:bg-[#12141a]">
        <div className="p-3 max-w-5xl mx-auto space-y-3">
          {/* ========================================================= */}
          {/* ⚡ v7.5 Monetization Engine & Life Capital Quick Action Bar */}
          {/* ========================================================= */}
          <div className="rounded-2xl bg-gradient-to-r from-zinc-900 via-gray-900 to-zinc-800 text-white p-3 sm:p-3.5 shadow-md border border-zinc-700/80 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center text-white shrink-0 shadow-sm">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-extrabold tracking-tight truncate">
                    เครื่องยนต์สร้างกระแสเงินสด (Monetization Engine v7.5)
                  </span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-red-500/30 text-red-200 border border-red-500/40 font-bold shrink-0">
                    ใหม่ล่าสุด
                  </span>
                </div>
                <p className="text-[10px] text-gray-300 truncate">
                  {scannedLifeCapital
                    ? `✨ มีมูลค่าทุนชีวิตแฝงสะสม: ฿${scannedLifeCapital.totalValuationThb.toLocaleString()} บาท (พร้อมแปลงเป็นหุ้น)`
                    : 'สแกนหาทุนชีวิตแฝง (0 บาท) หรือปลดล็อกช่องทางทำเงินครบทั้ง 6 แกน'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 w-full">
              <button
                type="button"
                onClick={() => setShowScannerModal(true)}
                className="flex-1 min-w-[120px] min-h-[36px] py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-[11px] font-bold flex items-center justify-center gap-1 shadow-sm active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span>สแกนทุน (0 บ.)</span>
              </button>

              <button
                type="button"
                onClick={() => setShowTopCompass((v) => !v)}
                className={`flex-1 min-w-[120px] min-h-[36px] py-1.5 px-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 shadow-sm active:scale-95 transition-all cursor-pointer whitespace-nowrap ${
                  showTopCompass
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-600'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-brand-red shrink-0" />
                <span>{showTopCompass ? 'ซ่อน 6 แกน ▲' : '6 แกนทำเงิน ▼'}</span>
              </button>
            </div>
          </div>

          {/* Top Level 6-Axis Compass Expanded View */}
          {showTopCompass && (
            <div className="animate-fadeIn">
              <SixAxisCompass
                opp={
                  selectedChain.supply_chain_nodes[0]?.micro_opportunities[0] || {
                    strategy_type: 'DISINTERMEDIATION',
                    model_name: `ผู้เชี่ยวชาญ & ตัวกลางสายการผลิต (${selectedChain.product.product_name})`,
                    target_persona_tags: ['บุคคลทั่วไป', 'งบ 0 บาท'],
                    how_to_start: 'ใช้เครือข่ายและทักษะจับคู่ผู้ซื้อกับผู้ผลิต',
                    capital_required_thb: '0 - 5,000',
                    expected_margin_percent: '25% - 40%',
                    feasibility_score: {
                      low_capital: 5,
                      profit_margin: 4,
                      ease_of_entry: 4,
                      aggregability: 4,
                      total_score: 17,
                    },
                    required_weapons: {
                      tools_and_equipment: 'สมาร์ทโฟน, LINE Official',
                      skills_needed: 'การเจรจาต่อรอง, การตลาดท้องถิ่น',
                      legal_and_permits: 'ทะเบียนพาณิชย์ (เมื่อเริ่มมีรายได้ประจำ)',
                    },
                    action_links: {
                      go_to_capital_tab: 'ตั้งตารางหุ้น 0 บาทด้วย Sweat Equity',
                      go_to_local_tab: 'จับคู่โรงงานแปรรูปใกล้บ้าน',
                    },
                  }
                }
                node={selectedChain.supply_chain_nodes[0]}
                sectorId={selectedChain.taxonomy.sector_id}
                onAction={handleActionKind}
                onOpenScanner={() => setShowScannerModal(true)}
              />
            </div>
          )}

          {activeStep === 1 && (
            <StepIdentity
              onPick={(name, ctx) => handleSelectProduct(name, ctx.sectorId, ctx.subName)}
              onOpenScanner={() => setShowScannerModal(true)}
              onOpenCompass={() => setShowTopCompass((v) => !v)}
            />
          )}

          {activeStep === 2 && (
            <StepChain
              chain={selectedChain}
              selectedOppKey={selectedOppKey}
              onSelectOpp={setSelectedOppKey}
              onAction={handleActionKind}
              onBackToStep1={() => setActiveStep(1)}
              onNavigateStep={(step, oppKey) => {
                if (oppKey) setSelectedOppKey(oppKey);
                setActiveStep(step);
              }}
            />
          )}

          {activeStep === 3 && (
            <StepOpportunities
              chain={selectedChain}
              selectedOppKey={selectedOppKey}
              onSelectOpp={setSelectedOppKey}
              onAction={handleActionKind}
              onNavigateStep={(step, oppKey) => {
                if (oppKey) setSelectedOppKey(oppKey);
                setActiveStep(step);
              }}
            />
          )}

          {activeStep === 4 && (
            <StepSimulator
              chain={selectedChain}
              selectedOppKey={selectedOppKey}
              onSelectOpp={setSelectedOppKey}
              onAction={handleActionKind}
            />
          )}

          {activeStep === 5 && (
            <StepWeapons
              chain={selectedChain}
              selectedOppKey={selectedOppKey}
              onSelectOppKey={setSelectedOppKey}
              onAction={handleAction}
              onNavigateStep={setActiveStep}
            />
          )}

          {activeStep === 6 && (
            <StepConnect
              chain={selectedChain}
              selectedOppKey={selectedOppKey}
              onSelectOppKey={setSelectedOppKey}
              onAction={handleAction}
              onNavigateTab={handleNavigateTabString}
            />
          )}

          {activeStep >= 7 && activeStep <= 12 && (
            <StepRoadmap
              step={activeStep}
              chain={selectedChain}
              onNavigateStep={setActiveStep}
              onNavigateTab={handleNavigateTabString}
            />
          )}
        </div>
      </div>

      <HiddenNodesScannerModal
        isOpen={showScannerModal}
        onClose={() => setShowScannerModal(false)}
        onApplyToCapTable={(data) => {
          setScannedLifeCapital(data);
          triggerCrossTab('CAPITAL', undefined, undefined, undefined, {
            scannerData: data,
          });
        }}
        onFindLocalPartners={() => {
          triggerCrossTab('LOCAL');
        }}
      />

      <ProductionGeneratingModal
        isOpen={isGenerating}
        generatingName={generatingName}
        generatingPhase={generatingPhase}
      />

      <ProductionApiKeyModal
        isOpen={showKeyModal}
        apiKeyInput={apiKeyInput}
        onApiKeyChange={setApiKeyInput}
        onClose={() => setShowKeyModal(false)}
        onSave={handleSaveApiKey}
      />
    </div>
  );
};
