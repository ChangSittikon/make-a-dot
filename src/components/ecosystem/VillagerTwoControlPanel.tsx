'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MainTabType } from './types';
import { EcosystemTool, HumanStateContext } from '@/lib/ecosystem-tools/types';
import { LifeTriageTool } from './LifeTriageTool';
import {
  Coins,
  Factory,
  MapPin,
  Wrench,
  ChevronRight,
  ChevronDown,
  Building2,
  Network,
  Lightbulb,
} from 'lucide-react';

export interface EcosystemModuleItem {
  id: Exclude<MainTabType, 'ND_TOOLS' | 'PROCESS'>;
  label: string;
  badge: string;
  icon: React.FC<{ className?: string }>;
}

/** ประตูโปรเจกต์ 5 ทาง: เริ่มใหม่ก่อน แล้วต่อด้วยทำทุน/ทำผลิต/ทำใกล้/แก้ปัญหา (ทำเมือง/ผังระบบถูกพับไว้ในหมวด "เพิ่มเติม") */
export const VILLAGER_TWO_MODULES: EcosystemModuleItem[] = [
  { id: 'CAPITAL', label: 'ทำทุน', badge: 'แบ่งหุ้นและเงินทุน', icon: Coins },
  { id: 'PRODUCTION', label: 'ทำผลิต', badge: 'หาผู้ผลิตและต้นทุน', icon: Factory },
  { id: 'LOCAL', label: 'ทำใกล้', badge: 'หาช่างและร้านใกล้บ้าน', icon: MapPin },
  { id: 'SOLVER', label: 'แก้ปัญหาหน้างาน', badge: '3 เครื่องมือด่วน', icon: Wrench },
];

export const VILLAGER_TWO_EXTRA_MODULES: EcosystemModuleItem[] = [
  { id: 'CITY', label: 'ทำเมือง', badge: 'เร็วๆ นี้', icon: Building2 },
  { id: 'ECOSYSTEM', label: 'ผังระบบนิเวศ', badge: 'ใช้ตอนสาธิต', icon: Network },
];

const FLOW_LABEL: Record<string, string> = {
  BOARD: 'ไปบอร์ดหาคนช่วย',
  CAPITAL: 'ไปหน้าแบ่งทุน',
  WALLET: 'ไปจัดการงวดเงิน',
};

export type VillagerTwoSection = 'MONEY' | 'PROJECT';

interface VillagerTwoControlPanelProps {
  humanContext: HumanStateContext;
  onHumanContextChange: (next: HumanStateContext) => void;
  onNavigateMainTab?: (tab: MainTabType) => void;
  hasBridgeSync?: boolean;
  isPcMode?: boolean;
  moneyTools: EcosystemTool[];
  extraTools: EcosystemTool[];
  activeSection: VillagerTwoSection;
  onSectionChange: (section: VillagerTwoSection) => void;
  onSelectTool: (tool: EcosystemTool) => void;
}

export const VillagerTwoControlPanel: React.FC<VillagerTwoControlPanelProps> = ({
  onHumanContextChange,
  onNavigateMainTab,
  hasBridgeSync = false,
  isPcMode = false,
  moneyTools,
  extraTools,
  activeSection,
  onSectionChange,
  onSelectTool,
}) => {
  const [isExtraOpen, setIsExtraOpen] = useState(false);

  return (
    <div className="space-y-3">
      {/* 01 — ชีวิตฉันตอนนี้: ถาม 3 ข้อ แล้วพาไปเครื่องมือที่ใช่ */}
      <LifeTriageTool
        onContextChange={onHumanContextChange}
        onSelectTool={onSelectTool}
        isPcMode={isPcMode}
      />

      {/* 02 — สวิตช์เส้นบาง 2 ช่อง: คุมเงิน-สัญญา / ประตูโปรเจกต์ */}
      <div
        role="tablist"
        aria-label="เลือกกลุ่มเครื่องมือชาวบ้าน2"
        className="grid grid-cols-2 border-b border-slate-900/10"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'MONEY'}
          data-section-tab="MONEY"
          onClick={() => onSectionChange('MONEY')}
          className={`min-h-[44px] px-2 pb-2 pt-1 text-left border-b-2 transition-colors ${
            activeSection === 'MONEY'
              ? 'border-[#FF1A1A] text-[#0F172A]'
              : 'border-transparent text-slate-500 hover:text-[#0F172A]'
          }`}
        >
          <span className="block text-[11.5px] font-extrabold leading-tight">คุมเงิน-สัญญา</span>
          <span className="block text-[10px] text-slate-500 mt-0.5">
            {moneyTools.length} ตัว
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'PROJECT'}
          data-section-tab="PROJECT"
          onClick={() => onSectionChange('PROJECT')}
          className={`min-h-[44px] px-2 pb-2 pt-1 text-left border-b-2 transition-colors ${
            activeSection === 'PROJECT'
              ? 'border-[#FF1A1A] text-[#0F172A]'
              : 'border-transparent text-slate-500 hover:text-[#0F172A]'
          }`}
        >
          <span className="block text-[11.5px] font-extrabold leading-tight">ประตูโปรเจกต์</span>
          <span className="block text-[10px] text-slate-500 mt-0.5">
            {VILLAGER_TWO_MODULES.length + 1} เมนู
          </span>
        </button>
      </div>

      {activeSection === 'MONEY' && (
        <div className="grid grid-cols-2 gap-2.5">
          {moneyTools.map((tool, index) => (
            <button
              key={tool.id}
              type="button"
              data-tool-id={tool.id}
              onClick={() => onSelectTool(tool)}
              className="rounded-[20px] bg-white p-3 min-h-[104px] border border-slate-900/10 flex flex-col justify-between text-left transition-all hover:border-slate-900/35 active:scale-[0.98] group"
            >
              <div className="flex items-center justify-between w-full gap-1 mb-2">
                <span className="text-[10px] font-mono font-bold text-[#FF1A1A] tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="w-6 h-6 rounded-full border border-slate-900/10 flex items-center justify-center text-slate-500 group-hover:border-[#FF1A1A] group-hover:text-[#FF1A1A] shrink-0 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <span className="text-xs sm:text-[12.5px] font-bold text-[#0F172A] leading-snug block">
                {tool.title}
              </span>
              {tool.flowTarget && (
                <span className="text-[9.5px] text-slate-500 mt-1.5 block">
                  {FLOW_LABEL[tool.flowTarget]}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {activeSection === 'PROJECT' && (
        <div className="rounded-[22px] bg-white border border-slate-900/10 overflow-hidden divide-y divide-slate-900/[0.07]">
          <Link
            href="/project/new"
            data-module-tab="NEW_PROJECT"
            className="w-full min-h-[52px] px-3.5 py-2.5 bg-white flex items-center justify-between gap-2 text-left transition-colors hover:bg-[#F8FAFC] active:scale-[0.99] group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-[#FF1A1A] flex items-center justify-center text-white shrink-0">
                <Lightbulb className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[12px] font-extrabold text-[#0F172A] leading-tight">
                    เริ่มโปรเจกต์ใหม่
                  </span>
                  <span className="text-[9.5px] font-bold text-[#FF1A1A]">ใหม่</span>
                </div>
                <span className="text-[10px] text-slate-500 block leading-tight mt-0.5">
                  จัดไอเดียและหาจุดที่ขาด
                </span>
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#FF1A1A] shrink-0 transition-colors" />
          </Link>
          {VILLAGER_TWO_MODULES.map((mod) => {
            const Icon = mod.icon;
            const showSync = hasBridgeSync && (mod.id === 'CAPITAL' || mod.id === 'LOCAL');
            return (
              <button
                key={mod.id}
                type="button"
                data-module-tab={mod.id}
                onClick={() => onNavigateMainTab?.(mod.id)}
                className="w-full min-h-[52px] px-3.5 py-2.5 bg-white flex items-center justify-between gap-2 text-left transition-colors hover:bg-[#F8FAFC] active:scale-[0.99] group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-[#F8FAFC] border border-slate-900/[0.08] flex items-center justify-center text-[#0F172A] shrink-0 group-hover:border-[#FF1A1A]/40">
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12px] font-bold text-[#0F172A] leading-tight">
                        {mod.label}
                      </span>
                      {showSync && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF1A1A] shrink-0" />
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 block leading-tight mt-0.5">
                      {showSync ? 'เชื่อมต่อแล้ว' : mod.badge}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#FF1A1A] shrink-0 transition-colors" />
              </button>
            );
          })}
        </div>
      )}

      {/* เพิ่มเติม — พับไว้ท้ายหน้า ไม่แย่งสายตา */}
      <section className="rounded-[22px] bg-white border border-slate-900/10 overflow-hidden">
        <button
          type="button"
          onClick={() => setIsExtraOpen((v) => !v)}
          aria-expanded={isExtraOpen}
          className="w-full min-h-[48px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left"
        >
          <div className="flex items-baseline gap-1.5">
            <span className="text-[11px] font-mono font-bold text-slate-400">03</span>
            <span className="text-[11.5px] font-bold text-[#0F172A]">เพิ่มเติม</span>
            <span className="text-[9.5px] font-mono text-slate-400">
              {VILLAGER_TWO_EXTRA_MODULES.length + extraTools.length} รายการ
            </span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 transition-transform ${
              isExtraOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isExtraOpen && (
          <div className="border-t border-slate-900/[0.07] divide-y divide-slate-900/[0.07]">
            {VILLAGER_TWO_EXTRA_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  data-module-tab={mod.id}
                  onClick={() => onNavigateMainTab?.(mod.id)}
                  className="w-full min-h-[46px] px-3.5 py-2 flex items-center justify-between gap-2 text-left hover:bg-[#F8FAFC]"
                >
                  <span className="flex items-center gap-2 text-[11.5px] font-bold text-[#0F172A]">
                    <Icon className="w-3.5 h-3.5 text-slate-500" />
                    {mod.label}
                  </span>
                  <span className="text-[9px] font-mono text-[#D97706]">{mod.badge}</span>
                </button>
              );
            })}
            {extraTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                data-tool-id={tool.id}
                onClick={() => onSelectTool(tool)}
                className="w-full min-h-[46px] px-3.5 py-2 flex items-center justify-between gap-2 text-left hover:bg-[#F8FAFC]"
              >
                <span className="text-[11.5px] font-bold text-[#0F172A]">{tool.title}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
