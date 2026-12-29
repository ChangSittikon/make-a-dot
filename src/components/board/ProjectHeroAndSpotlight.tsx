'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  HotMissionCandidate,
  IndustryOption,
  cleanMissionHeadline,
  formatLiveDuration,
  parseMissionDeadline,
} from '@/lib/project-readiness';

interface ProjectHeroAndSpotlightProps {
  industries: IndustryOption[];
  selectedIndustryId: string;
  onSelectIndustry: (industryId: string) => void;
  showSavedOnly: boolean;
  savedCount: number;
  onToggleSavedOnly: () => void;
  hotMissions: HotMissionCandidate[];
}

let currentClockMs = 0;

function subscribeClock(onChange: () => void) {
  currentClockMs = Date.now();
  const initTimer = window.setTimeout(() => {
    currentClockMs = Date.now();
    onChange();
  }, 0);
  const timer = window.setInterval(() => {
    currentClockMs = Date.now();
    onChange();
  }, 1000);
  return () => {
    window.clearTimeout(initTimer);
    window.clearInterval(timer);
  };
}

function getClientNow(): number | null {
  return currentClockMs > 0 ? currentClockMs : null;
}

function getServerNow(): number | null {
  return null;
}

export const ProjectHeroAndSpotlight: React.FC<ProjectHeroAndSpotlightProps> = ({
  industries,
  selectedIndustryId,
  onSelectIndustry,
  showSavedOnly,
  savedCount,
  onToggleSavedOnly,
  hotMissions,
}) => {
  const [missionIndex, setMissionIndex] = useState(0);
  const nowMs = useSyncExternalStore(subscribeClock, getClientNow, getServerNow);

  const safeIndex = hotMissions.length > 0 ? missionIndex % hotMissions.length : 0;
  const activeMission = hotMissions[safeIndex] || null;

  const clockDisplay = useMemo(() => {
    if (!activeMission || nowMs === null) return null;
    const deadline = parseMissionDeadline(activeMission);
    if (deadline && deadline.getTime() > nowMs) {
      const dur = formatLiveDuration(deadline.getTime() - nowMs);
      return {
        label: 'ปิดรับในอีก',
        text: dur.days > 0 ? `${dur.days} วัน ${dur.hms}` : dur.hms,
      };
    }
    if (activeMission.createdAt) {
      const createdMs = new Date(activeMission.createdAt).getTime();
      if (!Number.isNaN(createdMs) && nowMs >= createdMs) {
        const dur = formatLiveDuration(nowMs - createdMs);
        return {
          label: 'เปิดรับมาแล้ว',
          text: dur.days > 0 ? `${dur.days} วัน ${dur.hms}` : dur.hms,
        };
      }
    }
    return null;
  }, [activeMission, nowMs]);

  const handlePrevMission = () => {
    if (hotMissions.length < 2) return;
    setMissionIndex((prev) => (prev - 1 + hotMissions.length) % hotMissions.length);
  };

  const handleNextMission = () => {
    if (hotMissions.length < 2) return;
    setMissionIndex((prev) => (prev + 1) % hotMissions.length);
  };

  return (
    <div className="space-y-5">
      {/* 1. Single Dominant Brand Red Hero Card (New Swiss 70/20/5/5) */}
      <section className="relative overflow-hidden rounded-[24px] bg-[#FF1A1A] p-5 text-white shadow-sm">
        {/* Subtle geometric connected-dots watermark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 180"
          className="pointer-events-none absolute -right-5 -bottom-7 h-36 w-36 text-white/15"
          fill="none"
        >
          <line x1="36" y1="112" x2="112" y2="48" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
          <line x1="112" y1="48" x2="146" y2="128" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
          <line x1="36" y1="112" x2="146" y2="128" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
          <circle cx="36" cy="112" r="16" fill="currentColor" />
          <circle cx="112" cy="48" r="16" fill="currentColor" />
          <circle cx="146" cy="128" r="16" fill="currentColor" />
        </svg>

        <div className="relative z-10 max-w-[260px]">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
            <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-white/90">
              NEW ERA
            </span>
          </div>
          <h2 className="text-[28px] font-black leading-[0.95] tracking-[-0.03em]">
            MAKE A DOT
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-white/90">
            พลังของคนตัวเล็ก เชื่อมจุดสร้างสรรค์ผลงานชิ้นใหญ่
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Link
              href="/ecosystem"
              className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-white px-4 text-xs font-bold text-[#0F172A] shadow-2xs transition hover:bg-slate-100 active:scale-[0.98]"
            >
              เริ่มเชื่อมดอท
              <i className="fa-solid fa-arrow-right text-[10px] text-[#FF1A1A]" />
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/40 px-3.5 text-[11px] font-bold text-white transition hover:bg-white/10"
            >
              เริ่มค้นหา Flow
            </Link>
          </div>
        </div>
      </section>

      {/* 2. 12-Industry Squircle Icon Navigation */}
      {industries.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h3 className="text-sm font-bold text-[#0F172A]">ค้นหาตามอุตสาหกรรม</h3>
            <div className="flex items-center gap-2.5 shrink-0">
              {savedCount > 0 && (
                <button
                  type="button"
                  onClick={onToggleSavedOnly}
                  className={`inline-flex min-h-[30px] items-center gap-1 rounded-full border px-2.5 text-[11px] font-bold transition cursor-pointer ${
                    showSavedOnly
                      ? 'border-[#FF1A1A] bg-white text-[#FF1A1A]'
                      : 'border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/25'
                  }`}
                >
                  <i className={`${showSavedOnly ? 'fa-solid' : 'fa-regular'} fa-heart text-[10px] text-[#FF1A1A]`} />
                  <span className="tabular-nums">ที่บันทึก ({savedCount})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onSelectIndustry('ALL');
                  if (showSavedOnly) onToggleSavedOnly();
                }}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0284C7] hover:underline cursor-pointer"
              >
                ดูทั้งหมด
                <i className="fa-solid fa-chevron-right text-[10px]" />
              </button>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {industries.map((ind) => {
              const isSelected = !showSavedOnly && selectedIndustryId === ind.id;
              return (
                <button
                  key={ind.id}
                  type="button"
                  onClick={() => {
                    if (showSavedOnly) onToggleSavedOnly();
                    onSelectIndustry(isSelected ? 'ALL' : ind.id);
                  }}
                  className="group flex w-[66px] shrink-0 flex-col items-center gap-1.5 cursor-pointer"
                  aria-pressed={isSelected}
                >
                  <div
                    className={`flex h-[60px] w-[60px] items-center justify-center rounded-[18px] bg-white transition ${
                      isSelected
                        ? 'border-2 border-[#FF1A1A] shadow-xs'
                        : 'border border-slate-900/10 group-hover:border-slate-900/30'
                    }`}
                  >
                    <i
                      className={`${ind.icon || 'fa-solid fa-briefcase'} text-xl transition-colors ${
                        isSelected ? 'text-[#FF1A1A]' : 'text-slate-600 group-hover:text-[#0F172A]'
                      }`}
                    />
                  </div>
                  <span
                    className={`w-full text-center text-[10.5px] leading-tight line-clamp-2 ${
                      isSelected ? 'font-bold text-[#0F172A]' : 'font-medium text-slate-600'
                    }`}
                  >
                    {ind.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Live Hot Mission Card (Crisp White New Swiss — Zero Muddy Pink) */}
      {activeMission && (
        <section className="rounded-[22px] border border-slate-900/10 bg-white p-4 shadow-2xs">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#FF1A1A] animate-pulse shrink-0" />
                <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#FF1A1A]">
                  HOT MISSION
                </span>
                <span className="text-[10px] font-bold text-slate-400 tabular-nums">
                  {String(safeIndex + 1).padStart(2, '0')} / {String(hotMissions.length).padStart(2, '0')}
                </span>
              </div>
              <h4 className="text-sm font-bold leading-snug text-[#0F172A] line-clamp-2">
                {cleanMissionHeadline(activeMission)}
              </h4>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
                <span className="font-bold text-[#0F172A] tabular-nums">
                  {activeMission.bountyPrizeSatang > 0
                    ? `รางวัล ฿${(activeMission.bountyPrizeSatang / 100).toLocaleString()}`
                    : 'ค่าตอบแทนตามตกลง'}
                </span>
                {clockDisplay && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-slate-700 tabular-nums">
                    <span className="font-sans text-[10px] font-medium text-slate-500">
                      {clockDisplay.label}
                    </span>
                    {clockDisplay.text}
                  </span>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-2">
              <Link
                href={`/profile/bounty/${activeMission.id}`}
                className="inline-flex min-h-[36px] items-center justify-center rounded-full border-2 border-[#0F172A] bg-white px-3.5 text-xs font-bold text-[#0F172A] transition hover:bg-[#0F172A] hover:text-white active:scale-[0.98]"
              >
                เข้าร่วมทีม
              </Link>
              {hotMissions.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrevMission}
                    aria-label="งานด่วนก่อนหน้า"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-600 transition hover:border-slate-900/30 hover:text-[#0F172A] cursor-pointer"
                  >
                    <i className="fa-solid fa-chevron-left text-[10px]" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMission}
                    aria-label="งานด่วนถัดไป"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-600 transition hover:border-slate-900/30 hover:text-[#0F172A] cursor-pointer"
                  >
                    <i className="fa-solid fa-chevron-right text-[10px]" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
