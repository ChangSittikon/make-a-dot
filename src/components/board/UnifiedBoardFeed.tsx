'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  cleanIndustryName,
  cleanMissionHeadline,
  computeProjectReadiness,
} from '@/lib/project-readiness';
import type { BountyFilterState, BountyItem } from './BountyListTab';
import type { ProjectItem } from './ProjectListTab';
import { ProjectQuickJoinModal } from './ProjectQuickJoinModal';

export type FeedKind = 'ALL' | 'BOUNTY' | 'PROJECT' | 'URGENT';

interface UnifiedBoardFeedProps {
  feedKind: FeedKind;
  onChangeFeedKind: (kind: FeedKind) => void;
  projects: ProjectItem[];
  allProjects: ProjectItem[];
  bounties: BountyItem[];
  selectedIndustryId: string;
  selectedIndustryName?: string;
  activeFilter: BountyFilterState | null;
  onClearFilters: () => void;
  showSavedOnly: boolean;
  onToggleSavedOnly: () => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onShareBounty: (bounty: BountyItem) => void;
  isSignedIn: boolean;
  onToast: (message: string) => void;
}

const SAVED_STORAGE_KEY = 'mad_saved_projects';
const SAVED_EVENT = 'mad-saved-projects-change';
const EMPTY_IDS: string[] = [];
let cachedRawSaved: string | null = null;
let cachedParsedSaved: string[] = EMPTY_IDS;

function subscribeSaved(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(SAVED_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(SAVED_EVENT, onChange);
  };
}

function getSavedSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
    if (raw === cachedRawSaved) return cachedParsedSaved;
    cachedRawSaved = raw;
    if (!raw) {
      cachedParsedSaved = EMPTY_IDS;
      return cachedParsedSaved;
    }
    const parsed = JSON.parse(raw);
    cachedParsedSaved = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : EMPTY_IDS;
    return cachedParsedSaved;
  } catch {
    return EMPTY_IDS;
  }
}

const getServerSavedSnapshot = (): string[] => EMPTY_IDS;

export function useSavedBoardIds(): { savedIds: string[]; toggleSaveId: (id: string) => string } {
  const savedIds = useSyncExternalStore(subscribeSaved, getSavedSnapshot, getServerSavedSnapshot);
  const toggleSaveId = (id: string): string => {
    const exists = savedIds.includes(id);
    const next = exists ? savedIds.filter((item) => item !== id) : [...savedIds, id];
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(SAVED_STORAGE_KEY, serialized);
      cachedRawSaved = serialized;
      cachedParsedSaved = next;
      window.dispatchEvent(new Event(SAVED_EVENT));
    } catch {
      // Ignore storage errors
    }
    return exists ? 'นำออกจากรายการบันทึกแล้ว' : 'บันทึกรายการไว้แล้ว';
  };
  return { savedIds, toggleSaveId };
}

function formatScoutReward(raw: unknown): string | null {
  if (!raw) return null;
  const text = String(raw).trim();
  if (!text) return null;
  if (/^[\d,]+(\.\d+)?$/.test(text)) return `฿${text}`;
  return text;
}

function getBountyStatusInfo(status?: string, urgency?: string) {
  if (urgency === 'HOT_MISSION' || urgency === 'CRITICAL') {
    return { text: 'ด่วน', color: 'text-[#FF1A1A]', dot: 'bg-[#FF1A1A] animate-pulse' };
  }
  switch (status) {
    case 'NEGOTIATING':
      return { text: 'กำลังเจรจา', color: 'text-[#D97706]', dot: 'bg-[#D97706]' };
    case 'MATCHING':
      return { text: 'กำลังจับคู่', color: 'text-[#0284C7]', dot: 'bg-[#0284C7]' };
    default:
      return { text: 'เปิดรับงาน', color: 'text-[#059669]', dot: 'bg-[#059669]' };
  }
}

function getProjectStatusInfo(status: string) {
  switch (status) {
    case 'OPEN':
      return { text: 'เปิดรับทีม', color: 'text-[#FF1A1A]', dot: 'bg-[#FF1A1A] animate-pulse' };
    case 'ACTIVE':
    case 'IN_PROGRESS':
      return { text: 'กำลังดำเนินการ', color: 'text-[#0284C7]', dot: 'bg-[#0284C7]' };
    case 'COMPLETED':
      return { text: 'เสร็จสิ้น', color: 'text-[#059669]', dot: 'bg-[#059669]' };
    default:
      return { text: 'เตรียมเปิดรับ', color: 'text-slate-500', dot: 'bg-slate-400' };
  }
}

function StarScore({ score, maxScore }: { score: number; maxScore: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" title={`คะแนนความพร้อมจริง ${score}/${maxScore}`}>
      {Array.from({ length: maxScore }).map((_, i) => (
        <i
          key={i}
          className={`fa-solid fa-star text-[10px] ${i < score ? 'text-amber-400' : 'text-slate-200'}`}
        />
      ))}
      <span className="ml-1 text-[10px] font-bold tabular-nums text-slate-500">
        ({score}/{maxScore})
      </span>
    </span>
  );
}

type MergedEntry =
  | { kind: 'PROJECT'; id: string; project: ProjectItem; sortScore: number }
  | { kind: 'BOUNTY'; id: string; bounty: BountyItem; sortScore: number };

export function UnifiedBoardFeed({
  feedKind,
  onChangeFeedKind,
  projects,
  allProjects,
  bounties,
  selectedIndustryId,
  selectedIndustryName,
  activeFilter,
  onClearFilters,
  showSavedOnly,
  savedIds,
  onToggleSave,
  onShareBounty,
  isSignedIn,
  onToast,
}: UnifiedBoardFeedProps) {
  const [quickJoinProject, setQuickJoinProject] = useState<ProjectItem | null>(null);
  const [showDraftProjects, setShowDraftProjects] = useState(false);

  const featuredProjects = useMemo(() => {
    return [...allProjects]
      .filter((p) => p.isEndorsed || (p.status !== 'DRAFT' && (p.budgetSatang ?? 0) > 0))
      .sort((a, b) => {
        if (Boolean(a.isEndorsed) !== Boolean(b.isEndorsed)) return a.isEndorsed ? -1 : 1;
        const rA = computeProjectReadiness(a).score;
        const rB = computeProjectReadiness(b).score;
        if (rA !== rB) return rB - rA;
        return (b.budgetSatang ?? 0) - (a.budgetSatang ?? 0);
      })
      .slice(0, 6);
  }, [allProjects]);

  const { realProjects, draftProjects } = useMemo(() => {
    const filtered = showSavedOnly ? projects.filter((p) => savedIds.includes(p.id)) : projects;
    const real: ProjectItem[] = [];
    const drafts: ProjectItem[] = [];
    for (const p of filtered) {
      if (p.status === 'DRAFT' && (p.budgetSatang ?? 0) === 0 && !p.isEndorsed) {
        drafts.push(p);
      } else {
        real.push(p);
      }
    }
    return { realProjects: real, draftProjects: drafts };
  }, [projects, showSavedOnly, savedIds]);

  const visibleBounties = useMemo(() => {
    const base = showSavedOnly ? bounties.filter((b) => savedIds.includes(b.id)) : bounties;
    if (feedKind === 'URGENT') {
      return base.filter(
        (b) =>
          b.status === 'OPEN' &&
          (b.urgencyState === 'HOT_MISSION' || b.urgencyState === 'CRITICAL' || b.urgencyState === 'URGENT')
      );
    }
    return base;
  }, [bounties, showSavedOnly, savedIds, feedKind]);

  const urgentCount = useMemo(
    () =>
      bounties.filter(
        (b) =>
          b.status === 'OPEN' &&
          (b.urgencyState === 'HOT_MISSION' || b.urgencyState === 'CRITICAL' || b.urgencyState === 'URGENT')
      ).length,
    [bounties]
  );

  const mergedFeed = useMemo<MergedEntry[]>(() => {
    if (feedKind === 'PROJECT') {
      return realProjects.map((p) => ({
        kind: 'PROJECT',
        id: `p-${p.id}`,
        project: p,
        sortScore: computeProjectReadiness(p).score,
      }));
    }
    if (feedKind === 'BOUNTY' || feedKind === 'URGENT') {
      return visibleBounties.map((b) => ({
        kind: 'BOUNTY',
        id: `b-${b.id}`,
        bounty: b,
        sortScore: b.urgencyState === 'HOT_MISSION' ? 10 : 0,
      }));
    }
    // ALL: interleave top real projects and open bounties cleanly so both shine right away
    const items: MergedEntry[] = [];
    const maxLen = Math.max(realProjects.length, visibleBounties.length);
    for (let i = 0; i < maxLen; i++) {
      if (realProjects[i]) {
        items.push({ kind: 'PROJECT', id: `p-${realProjects[i].id}`, project: realProjects[i], sortScore: 0 });
      }
      if (visibleBounties[i]) {
        items.push({ kind: 'BOUNTY', id: `b-${visibleBounties[i].id}`, bounty: visibleBounties[i], sortScore: 0 });
      }
    }
    return items;
  }, [feedKind, realProjects, visibleBounties]);

  const showFeatured =
    featuredProjects.length > 0 &&
    !activeFilter &&
    !showSavedOnly &&
    selectedIndustryId === 'ALL' &&
    feedKind !== 'BOUNTY' &&
    feedKind !== 'URGENT';

  const hasAnyFilter = Boolean(activeFilter || showSavedOnly || selectedIndustryId !== 'ALL');

  const chips: { key: FeedKind; label: string; count: number }[] = [
    { key: 'ALL', label: 'ทั้งหมด', count: realProjects.length + bounties.length },
    { key: 'BOUNTY', label: 'ภารกิจปัญหา', count: bounties.length },
    { key: 'PROJECT', label: 'โปรเจกต์', count: realProjects.length },
    { key: 'URGENT', label: 'งานด่วน', count: urgentCount },
  ];

  return (
    <div className="space-y-5 pb-10">
      {/* Featured Projects Strip (Image 1 visual rhythm) */}
      {showFeatured && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-sm font-bold text-[#0F172A]">โปรเจกต์แนะนำ</h3>
            <span className="text-[11px] font-bold tabular-nums text-slate-500">
              {featuredProjects.length} โครงการ
            </span>
          </div>
          <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {featuredProjects.map((project) => {
              const isSaved = savedIds.includes(project.id);
              const readiness = computeProjectReadiness(project);
              return (
                <div
                  key={`featured-${project.id}`}
                  className="relative flex w-[184px] shrink-0 flex-col overflow-hidden rounded-[20px] border border-slate-900/10 bg-white shadow-2xs transition hover:border-slate-900/25"
                >
                  <button
                    type="button"
                    onClick={() => onToggleSave(project.id)}
                    aria-label={isSaved ? 'เลิกบันทึกโปรเจกต์' : 'บันทึกโปรเจกต์'}
                    className="absolute top-1.5 right-1.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-white/95 text-slate-400 shadow-2xs transition hover:border-[#FF1A1A] cursor-pointer"
                  >
                    <i className={`${isSaved ? 'fa-solid text-[#FF1A1A]' : 'fa-regular'} fa-heart text-xs`} />
                  </button>

                  {project.isEndorsed && (
                    <div className="absolute top-0 left-0 z-10 inline-flex items-center gap-1 rounded-br-xl bg-[#059669] px-2.5 py-1 text-[10px] font-bold text-white">
                      <i className="fa-solid fa-shield-halved text-[10px]" />
                      รับรอง
                    </div>
                  )}

                  <Link
                    href={`/project/${project.id}`}
                    className="flex h-[96px] items-center justify-center border-b border-slate-900/[0.06] bg-[#F8FAFC]"
                    style={{
                      backgroundImage: 'radial-gradient(rgba(15,23,42,0.08) 1px, transparent 1px)',
                      backgroundSize: '14px 14px',
                    }}
                  >
                    <i className={`${project.industry?.icon || 'fa-solid fa-folder'} text-3xl text-slate-300`} />
                  </Link>

                  <div className="flex flex-1 flex-col p-3">
                    <button
                      type="button"
                      onClick={() => setQuickJoinProject(project)}
                      className="mb-1 flex min-h-[24px] items-center text-left cursor-pointer"
                    >
                      <StarScore score={readiness.score} maxScore={readiness.maxScore} />
                    </button>
                    <Link href={`/project/${project.id}`} className="flex-1">
                      <h4 className="text-xs font-bold leading-snug text-[#0F172A] line-clamp-2">
                        {project.title || 'ไม่ได้ระบุชื่อโปรเจกต์'}
                      </h4>
                      <p className="mt-0.5 truncate text-[10px] text-slate-500">
                        {cleanIndustryName(project.industry?.name)}
                      </p>
                    </Link>

                    <div className="mt-2.5 flex items-center justify-between border-t border-slate-900/[0.06] pt-2">
                      <span className="text-xs font-black tabular-nums text-[#0F172A]">
                        {typeof project.budgetSatang === 'number' && project.budgetSatang > 0
                          ? `฿${(project.budgetSatang / 100).toLocaleString()}`
                          : 'ร่วมทุน'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuickJoinProject(project)}
                        aria-label={`ขอร่วมทีม ${project.title || ''}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/15 bg-white text-[#0F172A] transition hover:border-[#FF1A1A] hover:bg-[#FF1A1A] hover:text-white cursor-pointer"
                      >
                        <i className="fa-solid fa-plus text-xs" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Unified Feed Section */}
      <section id="unified-board-feed" className="space-y-3 scroll-mt-4">
        {/* Quiet Swiss Feed Filter Chips (single scroll row, >=36px hit target) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {chips.map((chip) => {
            const active = feedKind === chip.key;
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => onChangeFeedKind(chip.key)}
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'border-2 border-[#0F172A] bg-white text-[#0F172A]'
                    : 'border-slate-900/10 bg-white text-slate-500 hover:border-slate-900/25 hover:text-[#0F172A]'
                }`}
              >
                {chip.key === 'URGENT' && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF1A1A]" />
                )}
                <span>{chip.label}</span>
                <span className={`text-[10px] tabular-nums ${active ? 'text-[#FF1A1A]' : 'text-slate-400'}`}>
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Filter Summary */}
        {hasAnyFilter && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#FF1A1A]/20 bg-red-50/70 px-3 py-1.5">
            <div className="flex min-w-0 items-center gap-2 text-xs text-[#0F172A]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF1A1A]" />
              <span className="truncate font-bold">
                {activeFilter
                  ? `กรองตาม${activeFilter.type === 'occupation' ? 'อาชีพ' : 'ทักษะ'}: ${activeFilter.value}`
                  : showSavedOnly
                  ? `รายการที่บันทึกไว้ (${savedIds.length})`
                  : `หมวด: ${selectedIndustryName || 'เลือกแล้ว'}`}
              </span>
            </div>
            <button
              type="button"
              onClick={onClearFilters}
              className="min-h-[36px] shrink-0 rounded-full border border-slate-900/10 bg-white px-3 text-[11px] font-bold text-slate-700 transition hover:border-[#FF1A1A] hover:text-[#FF1A1A] cursor-pointer"
            >
              ล้างตัวกรอง
            </button>
          </div>
        )}

        {/* Merged Single-Outer-Card Feed (1px Hairlines, Calm New Swiss) */}
        {mergedFeed.length === 0 ? (
          <div className="rounded-[22px] border border-slate-900/10 bg-white p-8 text-center">
            <p className="text-sm font-bold text-[#0F172A]">ไม่พบรายการที่ตรงกับเงื่อนไข</p>
            <p className="mt-1 text-xs text-slate-500">
              ลองล้างตัวกรอง หรือเลือกดูหัวข้อทั้งหมด
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-4 min-h-[38px] rounded-full border border-slate-900/15 bg-white px-5 text-xs font-bold text-[#0F172A] transition hover:border-[#FF1A1A] hover:text-[#FF1A1A] cursor-pointer"
            >
              แสดงรายการทั้งหมด
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-900/[0.07] overflow-hidden rounded-[22px] border border-slate-900/10 bg-white">
            {mergedFeed.map((entry, idx) => {
              if (entry.kind === 'PROJECT') {
                const project = entry.project;
                const statusInfo = getProjectStatusInfo(project.status);
                const readiness = computeProjectReadiness(project);
                const isSaved = savedIds.includes(project.id);
                const memberCount = project._count?.members || 0;

                return (
                  <article key={entry.id} className="p-4">
                    <div className="mb-1.5 flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                        <span className="text-[10px] font-extrabold tracking-[0.1em] uppercase text-[#0284C7]">
                          โปรเจกต์
                        </span>
                        <span className={`inline-flex items-center gap-1 ${statusInfo.color}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
                          {statusInfo.text}
                        </span>
                        {project.isEndorsed && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#059669]">
                            <i className="fa-solid fa-shield-halved text-[10px]" />
                            รับรองแล้ว
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 text-xs font-black tabular-nums text-[#0F172A]">
                        {typeof project.budgetSatang === 'number' && project.budgetSatang > 0
                          ? `฿${(project.budgetSatang / 100).toLocaleString()}`
                          : 'ร่วมทุน'}
                      </span>
                    </div>

                    <Link href={`/project/${project.id}`} className="block">
                      <h4 className="text-sm font-bold leading-snug text-[#0F172A] line-clamp-2 hover:text-[#FF1A1A] transition-colors">
                        {project.title || 'ไม่ได้ระบุชื่อโปรเจกต์'}
                      </h4>
                    </Link>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <i className={`${project.industry?.icon || 'fa-solid fa-briefcase'} text-[10px] text-slate-400`} />
                        {cleanIndustryName(project.industry?.name)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuickJoinProject(project)}
                        className="min-h-[24px] cursor-pointer"
                      >
                        <StarScore score={readiness.score} maxScore={readiness.maxScore} />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        ทีม {memberCount} คน
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleSave(project.id)}
                          aria-label={isSaved ? 'เลิกบันทึกโปรเจกต์' : 'บันทึกโปรเจกต์'}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-400 transition hover:border-[#FF1A1A] cursor-pointer"
                        >
                          <i className={`${isSaved ? 'fa-solid text-[#FF1A1A]' : 'fa-regular'} fa-heart text-xs`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuickJoinProject(project)}
                          className="inline-flex min-h-[36px] items-center rounded-full border border-slate-900/15 bg-white px-4 text-xs font-bold text-[#0F172A] transition hover:border-[#FF1A1A] hover:text-[#FF1A1A] cursor-pointer"
                        >
                          ขอร่วมทีม
                        </button>
                      </div>
                    </div>
                  </article>
                );
              }

              const bounty = entry.bounty;
              const statusInfo = getBountyStatusInfo(bounty.status, bounty.urgencyState);
              const isSaved = savedIds.includes(bounty.id);
              const isTopUrgent = idx < 2 && bounty.urgencyState === 'HOT_MISSION';
              let scoutText: string | null = null;
              if (bounty.deepAttributes) {
                try {
                  const parsed =
                    typeof bounty.deepAttributes === 'string'
                      ? JSON.parse(bounty.deepAttributes)
                      : bounty.deepAttributes;
                  scoutText = formatScoutReward(parsed?.scoutReward);
                } catch {
                  // Ignore malformed JSON
                }
              }

              return (
                <article key={entry.id} className="p-4">
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="text-[10px] font-extrabold tracking-[0.1em] uppercase text-slate-500">
                        ภารกิจ
                      </span>
                      <span className={`inline-flex items-center gap-1 ${statusInfo.color}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
                        {statusInfo.text}
                      </span>
                      {scoutText && (
                        <span className="text-[10px] font-bold text-[#D97706]">
                          ชี้เป้า {scoutText}
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 text-sm font-black tabular-nums text-[#0F172A]">
                      {bounty.bountyPrizeSatang > 0
                        ? `฿${(bounty.bountyPrizeSatang / 100).toLocaleString()}`
                        : 'รอเจรจา'}
                    </span>
                  </div>

                  <Link href={`/profile/bounty/${bounty.id}`} className="block">
                    <h4 className="text-sm font-bold leading-snug text-[#0F172A] line-clamp-2 hover:text-[#FF1A1A] transition-colors">
                      {cleanMissionHeadline(bounty)}
                    </h4>
                  </Link>

                  {bounty.occupation?.name && (
                    <p className="mt-1 text-[11px] text-slate-500">
                      <i className="fa-solid fa-briefcase mr-1 text-[10px] text-slate-400" />
                      {bounty.occupation.name}
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleSave(bounty.id)}
                        aria-label={isSaved ? 'เลิกบันทึกภารกิจ' : 'บันทึกภารกิจ'}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-400 transition hover:border-[#FF1A1A] cursor-pointer"
                      >
                        <i className={`${isSaved ? 'fa-solid text-[#FF1A1A]' : 'fa-regular'} fa-heart text-xs`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onShareBounty(bounty)}
                        aria-label="แชร์เพื่อชี้เป้า"
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-slate-900/10 bg-white px-3 text-[11px] font-bold text-slate-600 transition hover:border-slate-900/30 cursor-pointer"
                      >
                        <i className="fa-solid fa-share-nodes text-[11px] text-[#FF1A1A]" />
                        แชร์
                      </button>
                    </div>
                    <Link
                      href={`/profile/bounty/${bounty.id}`}
                      className={`inline-flex min-h-[36px] items-center rounded-full px-4 text-xs font-bold transition ${
                        isTopUrgent
                          ? 'bg-[#FF1A1A] text-white hover:bg-red-700'
                          : 'border border-slate-900/15 bg-white text-[#0F172A] hover:border-[#FF1A1A] hover:text-[#FF1A1A]'
                      }`}
                    >
                      รับงาน
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Quiet Disclosure for Empty Draft Flow Projects */}
        {draftProjects.length > 0 && feedKind !== 'BOUNTY' && feedKind !== 'URGENT' && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowDraftProjects((v) => !v)}
              className="flex min-h-[38px] w-full items-center justify-between rounded-2xl border border-dashed border-slate-900/15 bg-white px-4 text-xs font-bold text-slate-500 transition hover:border-slate-900/30 hover:text-[#0F172A] cursor-pointer"
            >
              <span>ฉบับร่างที่ยังไม่ระบุงบ ({draftProjects.length})</span>
              <i className={`fa-solid fa-chevron-${showDraftProjects ? 'up' : 'down'} text-[10px]`} />
            </button>

            {showDraftProjects && (
              <div className="mt-2 divide-y divide-slate-900/[0.07] overflow-hidden rounded-[20px] border border-slate-900/10 bg-white">
                {draftProjects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/project/${project.id}`}
                    className="flex min-h-[48px] items-center justify-between gap-2 px-4 py-2.5 transition hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-700">{project.title}</p>
                      <p className="text-[10px] text-slate-400">
                        {cleanIndustryName(project.industry?.name)} · เตรียมเปิดรับ
                      </p>
                    </div>
                    <i className="fa-solid fa-chevron-right text-[10px] text-slate-300 shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {quickJoinProject && (
        <ProjectQuickJoinModal
          project={quickJoinProject}
          isSaved={savedIds.includes(quickJoinProject.id)}
          isSignedIn={isSignedIn}
          onToggleSave={onToggleSave}
          onClose={() => setQuickJoinProject(null)}
          onSuccess={onToast}
        />
      )}
    </div>
  );
}
