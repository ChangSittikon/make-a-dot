'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { HumanStateContext, EcosystemTool } from '@/lib/ecosystem-tools/types';
import {
  SIMPLE_ZONE_TOOLS,
  MONEY_CONTRACT_TOOLS,
  EXTRA_ZONE_TOOLS,
  CONSTRUCTION_DEEP_TOOLS,
  getIndustrySampleTools,
} from '@/lib/ecosystem-tools/tool-registry';
import { MainTabType } from '../types';
import { ToolInteractiveModal } from '../ToolInteractiveModal';
import { OpenEcosystemConnectorCard } from '../OpenEcosystemConnectorCard';
import {
  VillagerTwoControlPanel,
  VillagerTwoSection,
} from '../VillagerTwoControlPanel';
import { EcosystemSidebarRail } from '../EcosystemSidebarRail';
import { EcosystemDotHero } from '../EcosystemDotHero';
import { ECOSYSTEM_TOOL_ICON_MAP } from '../ecosystemIconMap';
import { ChevronRight, Sparkles } from 'lucide-react';

const FLOW_META: Record<string, { label: string; dot: string }> = {
  BOARD: { label: 'ไปบอร์ดหาคนช่วย', dot: '#FF1A1A' },
  CAPITAL: { label: 'ไปหน้าแบ่งทุน', dot: '#0284C7' },
  WALLET: { label: 'ไปจัดการงวดเงิน', dot: '#059669' },
};

interface NdToolsTabProps {
  initialSubTab?: string;
  onSidebarTabChange?: (subTab: string) => void;
  onJumpToCapital?: (industryId: string) => void;
  onNavigateMainTab?: (tab: MainTabType) => void;
  hasBridgeSync?: boolean;
  isPcMode?: boolean;
}

export const NdToolsTab: React.FC<NdToolsTabProps> = ({
  initialSubTab = 'highlight',
  onSidebarTabChange,
  onJumpToCapital,
  onNavigateMainTab,
  hasBridgeSync = false,
  isPcMode = false,
}) => {
  const searchParams = useSearchParams();
  const rawSubTab =
    initialSubTab || (searchParams ? searchParams.get('subtab') || 'highlight' : 'highlight');
  const urlSubTab = rawSubTab === 'demand' ? 'highlight' : rawSubTab;
  const [activeSidebarTab, setActiveSidebarTab] = useState<string>(urlSubTab);
  const [selectedTool, setSelectedTool] = useState<EcosystemTool | null>(null);
  const [villagerTwoSection, setVillagerTwoSection] = useState<VillagerTwoSection>(() =>
    searchParams && searchParams.get('section') === 'project' ? 'PROJECT' : 'MONEY'
  );

  const [syncedSubTab, setSyncedSubTab] = useState(urlSubTab);
  if (urlSubTab !== syncedSubTab) {
    setSyncedSubTab(urlSubTab);
    if (urlSubTab !== activeSidebarTab) setActiveSidebarTab(urlSubTab);
  }

  const handleSelectSidebarTab = (tabId: string) => {
    setActiveSidebarTab(tabId);
    onSidebarTabChange?.(tabId);
  };

  const [humanContext, setHumanContext] = useState<HumanStateContext>({
    activeD1: 'D1.1',
    activeSubD1: 'D1.1.1',
    isStressAlert: false,
  });

  const isSimpleZone = activeSidebarTab === 'highlight';
  const isVillagerTwo = activeSidebarTab === 'universal';
  const isConstruction = activeSidebarTab === 'construction';
  const isDeepZone = !isSimpleZone && !isVillagerTwo;

  const getActiveTools = (): EcosystemTool[] => {
    if (isSimpleZone) return SIMPLE_ZONE_TOOLS;
    if (isVillagerTwo) return MONEY_CONTRACT_TOOLS;
    if (isConstruction) return CONSTRUCTION_DEEP_TOOLS;
    return getIndustrySampleTools(activeSidebarTab);
  };

  const activeTools = getActiveTools();

  const categoryTitle = isSimpleZone
    ? 'ชาวบ้าน1 • ใช้ได้เลย'
    : isVillagerTwo
    ? 'ชาวบ้าน2 • คุมเงินและสัญญา'
    : isConstruction
    ? '01 ก่อสร้าง • เรียงตามงานจริง'
    : `${activeTools[0]?.categoryLabel || 'เครื่องมือเฉพาะทาง'} • ตัวอย่าง`;

  const categorySubtitle = isSimpleZone
    ? 'แตะเลือกปัญหาที่เจอ จบในหน้าจอเดียว'
    : isVillagerTwo
    ? 'ตั้งหลักเรื่องเงินและสัญญา ก่อนขยับไปทำโปรเจกต์'
    : isConstruction
    ? 'เครื่องมือต้นแบบ รอผู้เชี่ยวชาญรับรอง'
    : 'ตัวอย่างประจำสาย เปิดรับตัวจริงร่วมสร้างเครื่องมือ';

  const mappedCapIndustryId = isConstruction
    ? 'ind_01'
    : activeSidebarTab.startsWith('ind_')
    ? activeSidebarTab
    : 'ind_01';

  const handleOpenOmniBuildPlugin = () => {
    const pluginTool =
      CONSTRUCTION_DEEP_TOOLS.find((t) => t.id === 'D3.01.PLUGIN') ||
      CONSTRUCTION_DEEP_TOOLS[0];
    handleSelectSidebarTab('construction');
    setSelectedTool(pluginTool);
  };

  const renderToolGrid = (tools: EcosystemTool[], largeCards = false) => (
    <div className={tools.length === 1 ? 'grid grid-cols-1 gap-2.5' : 'grid grid-cols-2 gap-2.5'}>
      {tools.map((tool, index) => {
        const Icon = ECOSYSTEM_TOOL_ICON_MAP[tool.iconName] || Sparkles;
        const indexLabel = String(index + 1).padStart(2, '0');
        const flow = tool.flowTarget ? FLOW_META[tool.flowTarget] : null;
        return (
          <button
            key={tool.id}
            type="button"
            data-tool-id={tool.id}
            onClick={() => setSelectedTool(tool)}
            className={`relative overflow-hidden rounded-[20px] bg-white p-3 transition-all cursor-pointer flex flex-col justify-between text-left group active:scale-[0.98] border shadow-[0_8px_18px_-14px_rgba(15,23,42,0.22)] ${
              largeCards ? 'min-h-[118px]' : 'min-h-[96px]'
            } ${
              tool.isPlugin
                ? 'border-[#059669]/40 hover:border-[#059669]'
                : 'border-slate-900/10 hover:border-slate-900/35'
            }`}
          >
            <div className="flex items-center justify-between w-full gap-1 mb-2.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-[#F8FAFC] border border-slate-900/[0.08] flex items-center justify-center text-[#0F172A] shrink-0 transition-colors group-hover:border-[#FF1A1A]/35">
                  <Icon className="w-3.5 h-3.5" />
                </span>
                {tool.isPlugin ? (
                  <span className="flex flex-1 items-center gap-1 min-w-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#059669] shrink-0" />
                    <span className="text-[10px] font-bold text-[#059669] truncate">
                      ปลั๊กอิน
                    </span>
                  </span>
                ) : (
                  <span className="text-[10px] font-mono font-bold text-slate-400 tabular-nums group-hover:text-[#FF1A1A] transition-colors">
                    {indexLabel}
                  </span>
                )}
              </div>
              <span className="w-6 h-6 rounded-full border border-slate-900/10 flex items-center justify-center text-slate-500 group-hover:border-[#FF1A1A] group-hover:text-[#FF1A1A] shrink-0 transition-colors">
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>

            <span
              className={`${
                largeCards ? 'text-[13.5px]' : 'text-xs sm:text-[12.5px]'
              } font-bold text-[#0F172A] leading-snug w-full block`}
            >
              {tool.title || tool.name}
            </span>

            {tool.tier === 'SAMPLE' ? (
              <span className="flex items-center gap-1.5 text-[10px] font-medium text-[#D97706] mt-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] shrink-0" />
                <span>ตัวอย่าง • รอรับรอง</span>
              </span>
            ) : flow ? (
              <span className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-1.5">
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: flow.dot }}
                />
                <span className="truncate">{flow.label}</span>
              </span>
            ) : null}

            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-x-100"
              style={{ backgroundColor: tool.isPlugin ? '#059669' : '#FF1A1A' }}
            />
          </button>
        );
      })}
    </div>
  );

  const quickStartRows: Array<{
    idx: string;
    label: string;
    sub: string;
    dot: string;
    onClick: () => void;
  }> = [
    {
      idx: '01',
      label: 'อยากหาทุนหรือไอเดียไววันนี้',
      sub: 'เปิดหาทุนใกล้ตัว',
      dot: '#FF1A1A',
      onClick: () => {
        const target = SIMPLE_ZONE_TOOLS.find((t) => t.id === 'RULE-2') || SIMPLE_ZONE_TOOLS[0];
        if (target) setSelectedTool(target);
      },
    },
    {
      idx: '02',
      label: 'กำลังจะโอนเงินให้คนแปลกหน้า',
      sub: 'เปิดเช็กก่อนโอน',
      dot: '#059669',
      onClick: () => {
        const target = SIMPLE_ZONE_TOOLS.find((t) => t.id === 'D2.06') || SIMPLE_ZONE_TOOLS[3];
        if (target) setSelectedTool(target);
      },
    },
    {
      idx: '03',
      label: 'มีเรื่องเงินหรือสัญญากดอยู่',
      sub: 'ไปชาวบ้าน2',
      dot: '#0284C7',
      onClick: () => handleSelectSidebarTab('universal'),
    },
  ];

  return (
    <div className="flex-1 flex flex-col w-full h-full font-prompt bg-[#FAFAFB] overflow-hidden">
      <div className="flex-1 flex overflow-hidden">
        <EcosystemSidebarRail
          activeSidebarTab={activeSidebarTab}
          onSelectTab={handleSelectSidebarTab}
        />

        <main className="flex-1 min-w-0 overflow-y-auto pb-24 bg-[#FAFAFB] p-3 sm:p-4 space-y-3.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <EcosystemDotHero
            activeSidebarTab={activeSidebarTab}
            tools={activeTools}
            categoryTitle={categoryTitle}
            onSelectSidebarTab={handleSelectSidebarTab}
            onOpenTool={setSelectedTool}
            onJumpToCapital={
              onJumpToCapital ? () => onJumpToCapital(mappedCapIndustryId) : undefined
            }
          />

          <div className="flex items-baseline justify-between gap-2 px-1">
            <div className="flex min-w-0 items-baseline gap-1.5">
              {!isVillagerTwo && !/^\d{2}\s/.test(categoryTitle) && (
                <span className="text-[10.5px] font-mono font-bold text-[#FF1A1A] tabular-nums">
                  01
                </span>
              )}
              <h2 className="truncate text-[13px] font-extrabold text-[#0F172A] leading-snug">
                {categoryTitle}
              </h2>
            </div>
            <span
              className={`shrink-0 text-[10px] font-bold whitespace-nowrap ${
                isDeepZone ? 'text-[#D97706]' : 'text-slate-500'
              }`}
            >
              {categorySubtitle.length <= 26 ? categorySubtitle : isDeepZone ? 'ต้นแบบ' : `${activeTools.length} ตัว`}
            </span>
          </div>

          {isVillagerTwo && (
            <VillagerTwoControlPanel
              humanContext={humanContext}
              onHumanContextChange={setHumanContext}
              onNavigateMainTab={onNavigateMainTab}
              hasBridgeSync={hasBridgeSync}
              isPcMode={isPcMode}
              moneyTools={MONEY_CONTRACT_TOOLS}
              extraTools={EXTRA_ZONE_TOOLS}
              activeSection={villagerTwoSection}
              onSectionChange={setVillagerTwoSection}
              onSelectTool={setSelectedTool}
            />
          )}

          {!isVillagerTwo && renderToolGrid(activeTools, isSimpleZone)}

          {isSimpleZone && (
            <section className="space-y-2 pt-1">
              <div className="flex items-baseline gap-1.5 px-1">
                <span className="text-[10.5px] font-mono font-bold text-[#FF1A1A] tabular-nums">
                  02
                </span>
                <h3 className="text-[12.5px] font-extrabold text-[#0F172A]">
                  ยังไม่รู้เริ่มตัวไหนดี
                </h3>
              </div>

              <div className="rounded-[22px] bg-white border border-slate-900/10 overflow-hidden divide-y divide-slate-900/[0.07]">
                {quickStartRows.map((row) => (
                  <button
                    key={row.idx}
                    type="button"
                    onClick={row.onClick}
                    className="w-full min-h-[52px] px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors hover:bg-[#F8FAFC] active:scale-[0.99] group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: row.dot }}
                      />
                      <div className="min-w-0">
                        <span className="block text-[12px] font-bold text-[#0F172A] leading-tight truncate">
                          {row.label}
                        </span>
                        <span className="block text-[10.5px] text-slate-500 leading-tight mt-0.5">
                          {row.sub}
                        </span>
                      </div>
                    </div>
                    <span className="w-6 h-6 rounded-full border border-slate-900/10 flex items-center justify-center text-slate-400 group-hover:border-[#FF1A1A] group-hover:text-[#FF1A1A] shrink-0 transition-colors">
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {isDeepZone && (
            <OpenEcosystemConnectorCard
              activeSidebarTab={activeSidebarTab}
              onOpenOmniBuildPlugin={handleOpenOmniBuildPlugin}
              stepCode="02"
            />
          )}
        </main>
      </div>

      <ToolInteractiveModal
        tool={selectedTool}
        context={humanContext}
        isPcMode={isPcMode}
        onJumpToCapital={
          onJumpToCapital ? () => onJumpToCapital(mappedCapIndustryId) : undefined
        }
        onClose={() => setSelectedTool(null)}
      />
    </div>
  );
};
