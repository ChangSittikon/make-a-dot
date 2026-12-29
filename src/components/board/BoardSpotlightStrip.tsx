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

interface BoardSpotlightStripProps {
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

const getClientNow = (): number | null => (currentClockMs > 0 ? currentClockMs : null);
const getServerNow = (): number | null => null;

export const BoardSpotlightStrip: React.FC<BoardSpotlightStripProps> = ({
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

  const handlePrev = () => {
    if (hotMissions.length < 2) return;
    setMissionIndex((prev) => (prev - 1 + hotMissions.length) % hotMissions.length);
  };

  const handleNext = () => {
    if (hotMissions.length < 2) return;
    setMissionIndex((prev) => (prev + 1) % hotMissions.length);
  };

  return (
    <div className="space-y-4">
      {/* 12-Industry Squircle Bar — widened to 78px so long Thai labels never clip */}
      {industries.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h3 className="text-sm font-bold text-[#0F172A]">ค้นหาตามอุตสาหกรรม</h3>
            <div className="flex shrink-0 items-center gap-2">
              {savedCount > 0 && (
                <button
                  type="button"
                  onClick={onToggleSavedOnly}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold transition cursor-pointer ${
                    showSavedOnly
                      ? 'border-[#FF1A1A] bg-white text-[#FF1A1A]'
                      : 'border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/30'
                  }`}
                >
                  <i className={`${showSavedOnly ? 'fa-solid' : 'fa-regular'} fa-heart text-[11px] text-[#FF1A1A]`} />
                  <span className="tabular-nums">ที่บันทึก ({savedCount})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onSelectIndustry('ALL');
                  if (showSavedOnly) onToggleSavedOnly();
                }}
                className="inline-flex min-h-[36px] items-center gap-1 px-1 text-[11px] font-bold text-[#0284C7] hover:underline cursor-pointer"
              >
                ดูทั้งหมด
                <i className="fa-solid fa-chevron-right text-[10px]" />
              </button>
            </div>
          </div>

          <div className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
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
                  aria-pressed={isSelected}
                  className="group flex w-[82px] shrink-0 flex-col items-center gap-1.5 cursor-pointer"
                >
                  <div
                    className={`flex h-[58px] w-[58px] items-center justify-center rounded-[18px] bg-white transition ${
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
                    className={`w-full px-0.5 text-center text-[10.5px] leading-snug line-clamp-2 ${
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

      {/* Live Hot Mission Highlight (Crisp White New Swiss Card, all controls >=36px) */}
      {activeMission && (
        <section className="rounded-[22px] border border-slate-900/10 bg-white p-4 shadow-2xs">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF1A1A] animate-pulse" />
                <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#FF1A1A]">
                  HOT MISSION
                </span>
                <span className="text-[10px] font-bold tabular-nums text-slate-400">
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
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums text-slate-700">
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
                className="inline-flex min-h-[38px] items-center justify-center rounded-full border-2 border-[#0F172A] bg-white px-4 text-xs font-bold text-[#0F172A] transition hover:bg-[#0F172A] hover:text-white active:scale-[0.98]"
              >
                เข้าร่วมทีม
              </Link>
              {hotMissions.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="งานด่วนก่อนหน้า"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-600 transition hover:border-slate-900/35 hover:text-[#0F172A] cursor-pointer"
                  >
                    <i className="fa-solid fa-chevron-left text-[11px]" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="งานด่วนถัดไป"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-600 transition hover:border-slate-900/35 hover:text-[#0F172A] cursor-pointer"
                  >
                    <i className="fa-solid fa-chevron-right text-[11px]" />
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
