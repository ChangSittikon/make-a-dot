'use client';

import React from 'react';

export const SIMPLE_SIDEBAR_ITEMS = [
  { id: 'highlight', label: 'ชาวบ้าน1', numeral: '1' },
  { id: 'universal', label: 'ชาวบ้าน2', numeral: '2' },
];

export const DEEP_SIDEBAR_ITEMS = [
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

/* ความสูงคงที่ของแต่ละแถว ใช้คำนวณตำแหน่งจุดแดงบนไม้บรรทัด (ให้ตรงกับคลาส h-[..] ด้านล่าง) */
const VILLAGER_ROW_H = 60;
const DIVIDER_H = 14;
const DEEP_ROW_H = 48;
const DOT_SIZE = 7;

/** ตำแหน่งกึ่งกลางแนวตั้งของแถวที่เลือก (px จากขอบบนของราง) — คืน null ถ้าไม่รู้จักแท็บ */
const getIndicatorCenterY = (tabId: string): number | null => {
  const simpleIndex = SIMPLE_SIDEBAR_ITEMS.findIndex((item) => item.id === tabId);
  if (simpleIndex >= 0) {
    return simpleIndex * VILLAGER_ROW_H + VILLAGER_ROW_H / 2;
  }
  const deepIndex = DEEP_SIDEBAR_ITEMS.findIndex((item) => item.id === tabId);
  if (deepIndex >= 0) {
    return (
      SIMPLE_SIDEBAR_ITEMS.length * VILLAGER_ROW_H +
      DIVIDER_H +
      deepIndex * DEEP_ROW_H +
      DEEP_ROW_H / 2
    );
  }
  return null;
};

const TICK_BASE =
  'pointer-events-none absolute right-[8px] top-1/2 -translate-y-1/2 origin-right rounded-full transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none';

interface EcosystemSidebarRailProps {
  activeSidebarTab: string;
  onSelectTab: (tabId: string) => void;
}

export const EcosystemSidebarRail: React.FC<EcosystemSidebarRailProps> = ({
  activeSidebarTab,
  onSelectTab,
}) => {
  const indicatorCenterY = getIndicatorCenterY(activeSidebarTab);
  const dotOffsetY = (indicatorCenterY ?? 0) - DOT_SIZE / 2;

  return (
    <aside
      aria-label="เลือกโซนและสายงาน"
      className="relative w-[64px] shrink-0 bg-white overflow-y-auto overflow-x-hidden border-r border-slate-900/10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
    >
      <div className="relative w-full">
        {/* ไม้บรรทัดแนวดิ่ง: เส้นบาง 1px + ขีดบอกระยะทุกแถว */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-[16px]">
          <span className="absolute inset-y-0 right-[8px] w-px bg-slate-900/[0.08]" />
        </div>

        {SIMPLE_SIDEBAR_ITEMS.map((item) => {
          const isActive = activeSidebarTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-sidebar-tab={item.id}
              aria-current={isActive ? 'page' : undefined}
              title={item.label}
              onClick={() => onSelectTab(item.id)}
              className={`group relative w-full h-[60px] shrink-0 flex flex-col items-center justify-center text-center border-b border-slate-900/[0.05] transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF1A1A] ${
                isActive ? 'bg-[#FAFAFB]' : 'bg-white hover:bg-[#FAFAFB]'
              }`}
            >
              <span className="text-[8.5px] font-semibold leading-none tracking-[0.12em] text-slate-500">
                ชาวบ้าน
              </span>
              <span
                className={`mt-[5px] text-[28px] font-black leading-[0.85] tracking-[-0.04em] tabular-nums transition-colors duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
                  isActive ? 'text-[#FF1A1A]' : 'text-[#0F172A]'
                }`}
              >
                {item.numeral}
              </span>
              <span
                aria-hidden="true"
                className={`${TICK_BASE} ${
                  isActive
                    ? 'h-[2px] w-[8px] bg-[#0F172A]'
                    : 'h-px w-[4px] bg-slate-900/20 group-hover:w-[6px] group-hover:bg-slate-900/40'
                }`}
              />
            </button>
          );
        })}

        {/* เส้นคั่นแบบไม้บรรทัด: 3 ขีดสั้น-ยาว-สั้น */}
        <div aria-hidden="true" className="relative h-[14px] w-full shrink-0 flex items-center justify-center">
          <span className="absolute inset-x-2 h-px bg-slate-900/[0.08]" />
          <span className="relative flex items-center gap-[5px] bg-white px-1.5">
            <span className="h-[3px] w-px bg-slate-900/25" />
            <span className="h-[7px] w-px bg-slate-900/35" />
            <span className="h-[3px] w-px bg-slate-900/25" />
          </span>
        </div>

        {DEEP_SIDEBAR_ITEMS.map((item, index) => {
          const isActive = activeSidebarTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-sidebar-tab={item.id}
              aria-current={isActive ? 'page' : undefined}
              title={item.label}
              onClick={() => onSelectTab(item.id)}
              className={`group relative w-full h-[48px] shrink-0 flex flex-col items-center justify-center text-center border-b border-slate-900/[0.05] transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF1A1A] ${
                isActive ? 'bg-[#FAFAFB]' : 'bg-white hover:bg-[#FAFAFB]'
              }`}
            >
              <span
                className={`text-[8.5px] font-mono font-bold leading-none tabular-nums tracking-[0.04em] transition-colors duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
                  isActive ? 'text-[#FF1A1A]' : 'text-slate-400'
                }`}
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <span
                className={`mt-[4px] block whitespace-nowrap text-[10px] leading-none tracking-[0.01em] transition-colors duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
                  isActive ? 'font-extrabold text-[#0F172A]' : 'font-semibold text-slate-600 group-hover:text-[#0F172A]'
                }`}
              >
                {item.railLabel}
              </span>
              <span
                aria-hidden="true"
                className={`${TICK_BASE} ${
                  isActive
                    ? 'h-[2px] w-[8px] bg-[#0F172A]'
                    : 'h-px w-[4px] bg-slate-900/20 group-hover:w-[6px] group-hover:bg-slate-900/40'
                }`}
              />
            </button>
          );
        })}

        {/* จุดแดงชีวิตเดียวของราง: เลื่อนตามแถวที่เลือกด้วยฟิสิกส์เดียวกัน */}
        <span
          aria-hidden="true"
          data-rail-indicator
          className="pointer-events-none absolute right-[5px] top-0 h-[7px] w-[7px] rounded-full bg-[#FF1A1A] shadow-[0_0_0_3px_rgba(255,26,26,0.10)] transition-[transform,opacity] duration-[420ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
          style={{
            transform: `translate3d(0, ${dotOffsetY}px, 0)`,
            opacity: indicatorCenterY === null ? 0 : 1,
          }}
        />
      </div>
    </aside>
  );
};
