'use client';

import React from 'react';
import { MainTabType } from './types';
import { VILLAGER_TWO_MODULES, VILLAGER_TWO_EXTRA_MODULES } from './VillagerTwoControlPanel';
import { ArrowLeft } from 'lucide-react';

interface EcosystemSubTabBarProps {
  activeTab: MainTabType;
  onSelectTab: (tab: MainTabType) => void;
  onReturnToVillagerTwo: () => void;
  hasBridgeSync?: boolean;
  isPcMode?: boolean;
}

export const EcosystemSubTabBar: React.FC<EcosystemSubTabBarProps> = ({
  activeTab,
  onSelectTab,
  onReturnToVillagerTwo,
  hasBridgeSync = false,
  isPcMode = false,
}) => {
  return (
    <div
      className={`${
        isPcMode ? 'px-6 py-2' : 'px-2 py-1.5'
      } bg-white border-b border-slate-900/10 flex items-center justify-between gap-2 shrink-0 z-20`}
    >
      <div className="flex items-center gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <button
          type="button"
          onClick={onReturnToVillagerTwo}
          className={`flex items-center gap-1.5 shrink-0 rounded-full border border-slate-900/15 bg-white hover:border-[#FF1A1A] text-[#0F172A] font-bold transition-colors ${
            isPcMode ? 'min-h-[36px] px-3 text-xs' : 'min-h-[36px] px-2.5 text-[11px]'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#FF1A1A]" />
          <span>ชาวบ้าน2</span>
        </button>

        <span className="h-4 w-px bg-slate-900/10 shrink-0" />

        {[...VILLAGER_TWO_MODULES, ...VILLAGER_TWO_EXTRA_MODULES.filter((m) => activeTab === m.id)].map((mod) => {
          const isActive = activeTab === mod.id;
          const Icon = mod.icon;
          const showSync =
            hasBridgeSync && !isActive && (mod.id === 'CAPITAL' || mod.id === 'LOCAL');
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onSelectTab(mod.id)}
              className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all border-b-2 ${
                isPcMode ? 'min-h-[36px] px-3 text-xs' : 'min-h-[36px] px-2 text-[11px]'
              } ${
                isActive
                  ? 'border-[#FF1A1A] text-[#0F172A] font-extrabold'
                  : 'border-transparent text-slate-600 font-medium hover:text-[#0F172A]'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${
                  isActive ? 'text-[#FF1A1A]' : 'text-slate-400'
                }`}
              />
              <span>{mod.label}</span>
              {showSync && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF1A1A]" />
              )}
            </button>
          );
        })}
      </div>

      {isPcMode && (
        <span className="text-[10px] text-slate-400 font-mono hidden md:inline-block shrink-0">
          5-Tier Architecture • Cross-Tab Deep Sync
        </span>
      )}
    </div>
  );
};
