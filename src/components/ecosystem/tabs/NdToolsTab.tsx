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
import { NongDotRailIcon } from '../NongDotRailIcon';
import {
  Sparkles,
  Building,
  ChevronRight,
  PieChart,
  Cpu,
  Coins,
  Radar,
  Scale,
  Calculator,
  Clock,
  FileCheck,
  MessageSquareText,
  ShieldAlert,
  ShieldCheck,
  Activity,
  GraduationCap,
  Boxes,
  Receipt,
  UserCheck,
  Truck,
  ClipboardCheck,
  FileSpreadsheet,
  Server,
  BookOpen,
  Utensils,
  Leaf,
  BadgeDollarSign,
  Hotel,
  Wrench,
  Video,
  BookCheck,
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Radar, Coins, Cpu, Route: Sparkles, PieChart, ShieldAlert,
  Scale, Calculator, Clock, FileCheck, MessageSquareText, ShieldCheck, Activity, GraduationCap,
  Building, Boxes, Receipt, UserCheck, Truck, ClipboardCheck, FileSpreadsheet,
  Server, BookOpen, Utensils, Leaf, BadgeDollarSign, Hotel, Wrench, Video, BookCheck,
};

const FLOW_LABEL: Record<string, string> = {
  BOARD: 'ส่งขึ้นบอร์ดงาน',
  CAPITAL: 'ส่งเข้าแท็บทำทุน',
  WALLET: 'ผูกงวดเงิน /wallet',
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
  const rawSubTab = initialSubTab || (searchParams ? searchParams.get('subtab') || 'highlight' : 'highlight');
  const urlSubTab = rawSubTab === 'demand' ? 'highlight' : rawSubTab;
  const [activeSidebarTab, setActiveSidebarTab] = useState<string>(urlSubTab);
  const [selectedTool, setSelectedTool] = useState<EcosystemTool | null>(null);
  const [villagerTwoSection, setVillagerTwoSection] = useState<VillagerTwoSection>('MONEY');

  /* ซิงก์กับ prop แบบปรับ state ตอน render (ไม่ใช้ effect) */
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

  /* แถบซ้าย 2 โซน: บน = ชาวบ้าน1-2 (น้องดอทเต็มตัวกลางราง), ล่าง = 12 สายลึก (น้องดอทโผล่ครึ่งตัวตามสาย) */
  const simpleSidebarItems = [
    { id: 'highlight', label: 'ชาวบ้าน1' },
    { id: 'universal', label: 'ชาวบ้าน2' },
  ];

  const deepSidebarItems = [
    { id: 'construction', label: '01 ก่อสร้าง', railLabel: 'ก่อสร้าง' },
    { id: 'ind_02', label: '02 การแพทย์', railLabel: 'การแพทย์' },
    { id: 'ind_03', label: '03 เทคโนโลยี', railLabel: 'เทคโนโลยี' },
    { id: 'ind_04', label: '04 การศึกษา', railLabel: 'การศึกษา' },
    { id: 'ind_05', label: '05 อาหาร', railLabel: 'อาหาร' },
    { id: 'ind_06', label: '06 เกษตรกรรม', railLabel: 'เกษตรกรรม' },
    { id: 'ind_07', label: '07 ขนส่ง', railLabel: 'ขนส่ง' },
    { id: 'ind_08', label: '08 การเงิน', railLabel: 'การเงิน' },
    { id: 'ind_09', label: '09 ท่องเที่ยว', railLabel: 'ท่องเที่ยว' },
    { id: 'ind_10', label: '10 โรงงาน', railLabel: 'โรงงาน' },
    { id: 'ind_11', label: '11 สื่อ/บันเทิง', railLabel: 'สื่อ/บันเทิง' },
    { id: 'ind_12', label: '12 กฎหมาย', railLabel: 'กฎหมาย' },
  ];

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
    ? 'ชาวบ้าน2 • คุมเงินและเปิดโปรเจกต์'
    : isConstruction
    ? '01 ก่อสร้าง • เรียงตามทางปิดดีล'
    : `${activeTools[0]?.categoryLabel || 'เครื่องมือเฉพาะทาง'} • ตัวอย่าง`;

  const categorySubtitle = isSimpleZone
    ? 'พิมพ์ปัญหา แตะครั้งเดียว จบในหน้าจอเดียว'
    : isVillagerTwo
    ? 'ตั้งหลักเรื่องเงินและสัญญา แล้วค่อยขยับไปโปรเจกต์'
    : isConstruction
    ? 'เครื่องมือต้นแบบ • ยังรอผู้เชี่ยวชาญรับรอง'
    : 'ตัวอย่างเครื่องมือแกนประจำสาย • เปิดรับ Director ร่วมสร้างปลั๊กอิน 70%';

  const mappedCapIndustryId = isConstruction
    ? 'ind_01'
    : activeSidebarTab.startsWith('ind_')
    ? activeSidebarTab
    : 'ind_01';

  const handleOpenOmniBuildPlugin = () => {
    const pluginTool =
      CONSTRUCTION_DEEP_TOOLS.find((t) => t.id === 'D3.01.PLUGIN') || CONSTRUCTION_DEEP_TOOLS[0];
    handleSelectSidebarTab('construction');
    setSelectedTool(pluginTool);
  };

  const renderToolGrid = (tools: EcosystemTool[], largeCards = false) => (
    <div className="grid grid-cols-2 gap-2.5">
      {tools.map((tool, index) => {
        const Icon = ICON_MAP[tool.iconName] || Sparkles;
        const indexLabel = String(index + 1).padStart(2, '0');
        return (
          <button
            key={tool.id}
            type="button"
            data-tool-id={tool.id}
            onClick={() => setSelectedTool(tool)}
            className={`rounded-[20px] bg-white p-3 transition-all cursor-pointer flex flex-col justify-between text-left group active:scale-[0.98] border ${
              largeCards ? 'min-h-[124px]' : 'min-h-[96px]'
            } ${
              tool.isPlugin
                ? 'border-[#059669]/40 hover:border-[#059669]'
                : 'border-slate-900/10 hover:border-slate-900/35'
            }`}
          >
            <div className="flex items-center justify-between w-full gap-1 mb-2.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-[#F8FAFC] border border-slate-900/[0.08] flex items-center justify-center text-[#0F172A] shrink-0 group-hover:border-[#FF1A1A]/30">
                  <Icon className="w-3.5 h-3.5" />
                </span>
                {tool.isPlugin ? (
                  <span className="flex flex-1 items-center gap-1 min-w-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#059669] shrink-0" />
                    <span className="text-[8.5px] font-mono font-bold tracking-wide text-[#059669] uppercase truncate">
                      PLUGIN
                    </span>
                  </span>
                ) : (
                  <span className="text-[10px] font-mono font-bold text-slate-400 tabular-nums">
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
                largeCards ? 'text-sm' : 'text-xs sm:text-[12.5px]'
              } font-bold text-[#0F172A] leading-snug w-full block`}
            >
              {tool.title || tool.name}
            </span>

            {tool.tier === 'SAMPLE' ? (
              <span className="text-[9px] font-mono text-[#D97706] mt-1.5 block">
                ตัวอย่าง • รอ Director รับรอง
              </span>
            ) : tool.flowTarget ? (
              <span className="text-[9.5px] text-slate-500 mt-1.5 block">
                {FLOW_LABEL[tool.flowTarget]}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col w-full h-full font-prompt bg-[#FAFAFB] overflow-hidden">
      {/* Main Split: Readable Mobile Sidebar + Right Tool Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar — Nong Dot Swiss Rail (villagers centred / 12 deep lanes peeking from the edge) */}
        <aside className="w-[88px] shrink-0 bg-white overflow-y-auto overflow-x-hidden pb-24 border-r border-slate-900/10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex flex-col">
          {simpleSidebarItems.map((item) => {
            const isActive = activeSidebarTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-sidebar-tab={item.id}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                onClick={() => handleSelectSidebarTab(item.id)}
                className={`relative w-full h-[86px] shrink-0 flex flex-col items-center justify-start pt-[3px] border-b border-slate-900/[0.06] transition-colors text-center ${
                  isActive ? 'bg-[#FAFAFB] text-[#0F172A]' : 'text-slate-500 hover:bg-[#FAFAFB]'
                }`}
              >
                <span
                  className={`block w-[88px] h-[54px] transition-transform duration-200 ease-out ${
                    isActive ? 'scale-[1.06]' : ''
                  }`}
                >
                  <NongDotRailIcon tabId={item.id} />
                </span>
                <span
                  className={`block text-[10.5px] leading-none mt-[4px] tracking-[0.01em] ${
                    isActive ? 'font-extrabold text-[#0F172A]' : 'font-semibold text-slate-500'
                  }`}
                >
                  {item.label}
                </span>
                {isActive && (
                  <span className="absolute bottom-[7px] left-1/2 -translate-x-1/2 w-5 h-[2px] rounded-full bg-[#FF1A1A]" />
                )}
              </button>
            );
          })}

          {/* Hairline ruler between the two villagers and the 12 deep lanes */}
          <div aria-hidden="true" className="relative flex h-[22px] w-full items-center justify-center shrink-0">
            <span className="absolute inset-x-2 h-px bg-slate-900/[0.08]" />
            <span className="relative flex items-center gap-[5px] bg-white px-1.5">
              <span className="h-[3px] w-px bg-slate-900/20" />
              <span className="h-[7px] w-px bg-slate-900/30" />
              <span className="h-[3px] w-px bg-slate-900/20" />
            </span>
          </div>

          {deepSidebarItems.map((item) => {
            const isActive = activeSidebarTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-sidebar-tab={item.id}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                onClick={() => handleSelectSidebarTab(item.id)}
                className={`relative w-full h-[78px] shrink-0 overflow-hidden border-b border-slate-900/[0.05] transition-colors ${
                  isActive ? 'bg-[#FAFAFB]' : 'hover:bg-[#FAFAFB]'
                }`}
              >
                <span
                  className={`block w-[88px] h-[76px] origin-[15px_32px] transition-transform duration-200 ease-out ${
                    isActive ? 'scale-[1.05]' : ''
                  }`}
                >
                  <NongDotRailIcon tabId={item.id} />
                </span>
                <span
                  className={`absolute inset-x-0 bottom-[7px] block text-center text-[9.5px] leading-none tracking-[0.01em] ${
                    isActive ? 'font-extrabold text-[#0F172A]' : 'font-semibold text-slate-500'
                  }`}
                >
                  {item.railLabel}
                </span>
                {isActive && (
                  <span className="absolute bottom-[2px] left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-[#0F172A]" />
                )}
              </button>
            );
          })}
        </aside>

        {/* Right Content Area */}
        <main className="flex-1 min-w-0 overflow-y-auto pb-24 bg-[#FAFAFB] p-3 sm:p-5 space-y-4">
          {/* Compact Title — No VERIFIED badge, prototype status only */}
          <div className="rounded-[22px] bg-white border border-slate-900/10 p-3.5 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                {!isVillagerTwo && (
                  <span className="text-[11px] font-mono font-bold text-[#FF1A1A]">
                    01
                  </span>
                )}
                <span className="text-[10px] uppercase tracking-[0.12em] text-slate-500 font-bold">
                  {isSimpleZone
                    ? 'เลือกงานที่อยากให้เสร็จ'
                    : isVillagerTwo
                    ? 'ศูนย์ควบคุมชาวบ้าน2'
                    : 'เลือกเครื่องมือลงมือทำทันที'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF1A1A] shrink-0 animate-pulse" />
                <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug">
                  {categoryTitle}
                </h2>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">{categorySubtitle}</p>
            </div>
            <span
              className={`shrink-0 text-[9.5px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-full border bg-white ${
                isDeepZone
                  ? 'text-[#D97706] border-[#D97706]/30'
                  : 'text-slate-500 border-slate-900/15'
              }`}
            >
              {isDeepZone ? 'ต้นแบบ' : isSimpleZone ? `${activeTools.length} TOOLS` : 'CORE v1'}
            </span>
          </div>

          {/* ชาวบ้าน2: folded state + hairline switcher + lists */}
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

          {/* ชาวบ้าน1 → ทางไปสายที่ลึกกว่า */}
          {isSimpleZone && (
            <button
              type="button"
              onClick={() => handleSelectSidebarTab('universal')}
              className="w-full min-h-[44px] rounded-[16px] border border-slate-900/10 bg-white px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:border-slate-900/35 transition-colors"
            >
              <span className="text-[11.5px] font-bold text-[#0F172A]">
                มีเรื่องเงินหรือสัญญากดอยู่ › เริ่มที่ชาวบ้าน2
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          )}

          {/* Deep tabs: Director plugin slot + connected systems */}
          {isDeepZone && (
            <OpenEcosystemConnectorCard
              activeSidebarTab={activeSidebarTab}
              onOpenOmniBuildPlugin={handleOpenOmniBuildPlugin}
              stepCode="02"
            />
          )}
        </main>
      </div>

      {/* Interactive Tool Engine Modal + Action Bridge */}
      <ToolInteractiveModal
        tool={selectedTool}
        context={humanContext}
        onJumpToCapital={
          onJumpToCapital ? () => onJumpToCapital(mappedCapIndustryId) : undefined
        }
        onClose={() => setSelectedTool(null)}
      />
    </div>
  );
};
