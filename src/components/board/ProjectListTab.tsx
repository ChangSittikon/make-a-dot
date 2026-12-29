'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  HotMissionCandidate,
  cleanIndustryName,
  computeProjectReadiness,
  filterPublicIndustries,
} from '@/lib/project-readiness';
import { ProjectHeroAndSpotlight } from './ProjectHeroAndSpotlight';
import { ProjectQuickJoinModal } from './ProjectQuickJoinModal';

export interface IndustryFilterItem {
  id: string;
  name: string;
  icon?: string | null;
  order?: number;
}

export interface ProjectItem {
  id: string;
  title?: string;
  status: string;
  isEndorsed?: boolean;
  budgetSatang?: number;
  industryId?: string | null;
  industry?: {
    id?: string;
    name: string;
    icon?: string;
    order?: number;
  };
  owner?: {
    id?: string;
    name?: string | null;
    image?: string | null;
    trustScore?: number;
  };
  escrow?: {
    id: string;
    status: string;
  } | null;
  guarantor?: {
    id: string;
    status: string;
  } | null;
  _count?: {
    members: number;
    endorsements?: number;
  };
}

interface ProjectListTabProps {
  projects: ProjectItem[];
  allProjects?: ProjectItem[];
  industries?: IndustryFilterItem[];
  selectedIndustryId?: string;
  onSelectIndustry?: (industryId: string) => void;
  hotMissions?: HotMissionCandidate[];
  isSignedIn?: boolean;
  onToast?: (message: string) => void;
}

const SAVED_STORAGE_KEY = 'mad_saved_projects';
const SAVED_EVENT = 'mad-saved-projects-change';
const EMPTY_IDS: string[] = [];
let cachedRawSaved: string | null = null;
let cachedParsedSaved: string[] = EMPTY_IDS;

function subscribeSavedProjects(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(SAVED_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(SAVED_EVENT, onChange);
  };
}

function getSavedProjectsSnapshot(): string[] {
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

function getServerSavedSnapshot(): string[] {
  return EMPTY_IDS;
}

function writeSavedProjects(next: string[]): void {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(SAVED_STORAGE_KEY, serialized);
    cachedRawSaved = serialized;
    cachedParsedSaved = next;
    window.dispatchEvent(new Event(SAVED_EVENT));
  } catch {
    // Ignore storage errors
  }
}

const getProjectStatusDisplay = (status: string) => {
  switch (status) {
    case 'OPEN':
      return { text: 'เปิดรับทีม', color: 'text-[#FF1A1A]', dot: 'bg-[#FF1A1A] animate-pulse' };
    case 'ACTIVE':
    case 'IN_PROGRESS':
      return { text: 'กำลังดำเนินการ', color: 'text-[#0284C7]', dot: 'bg-[#0284C7]' };
    case 'COMPLETED':
      return { text: 'เสร็จสิ้น', color: 'text-[#059669]', dot: 'bg-[#059669]' };
    case 'DRAFT':
    default:
      return { text: 'เตรียมเปิดรับ', color: 'text-slate-500', dot: 'bg-slate-400' };
  }
};

function StarReadiness({ score, maxScore }: { score: number; maxScore: number }) {
  return (
    <div
      className="flex items-center gap-0.5"
      title={`คะแนนความพร้อมจริง ${score} จาก ${maxScore} ข้อ`}
    >
      {Array.from({ length: maxScore }).map((_, i) => (
        <i
          key={i}
          className={`fa-solid fa-star text-[10px] ${
            i < score ? 'text-amber-400' : 'text-slate-200'
          }`}
        />
      ))}
      <span className="ml-1 text-[10px] font-bold text-slate-500 tabular-nums">
        ({score}/{maxScore})
      </span>
    </div>
  );
}

export const ProjectListTab: React.FC<ProjectListTabProps> = ({
  projects,
  allProjects,
  industries = [],
  selectedIndustryId = 'ALL',
  onSelectIndustry,
  hotMissions = [],
  isSignedIn = false,
  onToast,
}) => {
  const savedIds = useSyncExternalStore(
    subscribeSavedProjects,
    getSavedProjectsSnapshot,
    getServerSavedSnapshot
  );
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [quickJoinProject, setQuickJoinProject] = useState<ProjectItem | null>(null);

  const toggleSaveProject = (projectId: string) => {
    const exists = savedIds.includes(projectId);
    const next = exists ? savedIds.filter((id) => id !== projectId) : [...savedIds, projectId];
    writeSavedProjects(next);
    onToast?.(exists ? 'นำออกจากรายการบันทึกแล้ว' : 'บันทึกโปรเจกต์ไว้แล้ว');
  };

  const publicIndustries = useMemo(() => filterPublicIndustries(industries), [industries]);

  const featuredProjects = useMemo(() => {
    const source = allProjects && allProjects.length > 0 ? allProjects : projects;
    return [...source]
      .filter((p) => p.isEndorsed || (p.status !== 'DRAFT' && (p.budgetSatang ?? 0) > 0))
      .sort((a, b) => {
        if (Boolean(a.isEndorsed) !== Boolean(b.isEndorsed)) return a.isEndorsed ? -1 : 1;
        const rA = computeProjectReadiness(a).score;
        const rB = computeProjectReadiness(b).score;
        if (rA !== rB) return rB - rA;
        return (b.budgetSatang ?? 0) - (a.budgetSatang ?? 0);
      })
      .slice(0, 6);
  }, [allProjects, projects]);

  const displayedProjects = useMemo(() => {
    if (!showSavedOnly) return projects;
    return projects.filter((p) => savedIds.includes(p.id));
  }, [projects, showSavedOnly, savedIds]);

  const showFeaturedStrip = featuredProjects.length > 0 && selectedIndustryId === 'ALL' && !showSavedOnly;

  return (
    <div className="space-y-5 pb-10">
      {/* Hero + 12-Industry Squircle Bar + Real Hot Mission Card */}
      {onSelectIndustry && (
        <ProjectHeroAndSpotlight
          industries={publicIndustries}
          selectedIndustryId={selectedIndustryId}
          onSelectIndustry={onSelectIndustry}
          showSavedOnly={showSavedOnly}
          savedCount={savedIds.length}
          onToggleSavedOnly={() => setShowSavedOnly((prev) => !prev)}
          hotMissions={hotMissions}
        />
      )}

      {/* Featured Projects Strip (Old /explore rich card layout, 100% real DB) */}
      {showFeaturedStrip && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-sm font-bold text-[#0F172A]">โปรเจกต์แนะนำ</h3>
            <span className="text-[11px] font-bold text-slate-500 tabular-nums">
              {featuredProjects.length} โครงการ
            </span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {featuredProjects.map((project) => {
              const isSaved = savedIds.includes(project.id);
              const readiness = computeProjectReadiness(project);
              const cleanIndName = cleanIndustryName(project.industry?.name);

              return (
                <div
                  key={`featured-${project.id}`}
                  className="relative flex w-[184px] shrink-0 flex-col overflow-hidden rounded-[20px] border border-slate-900/10 bg-white shadow-2xs transition hover:border-slate-900/25"
                >
                  {/* Working Heart Bookmark Button */}
                  <button
                    type="button"
                    onClick={() => toggleSaveProject(project.id)}
                    aria-label={isSaved ? 'เลิกบันทึกโปรเจกต์' : 'บันทึกโปรเจกต์'}
                    className="absolute top-2 right-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 border border-slate-900/10 text-slate-400 shadow-2xs transition hover:border-[#FF1A1A] cursor-pointer"
                  >
                    <i className={`${isSaved ? 'fa-solid text-[#FF1A1A]' : 'fa-regular'} fa-heart text-xs`} />
                  </button>

                  {/* Endorsed Badge */}
                  {project.isEndorsed && (
                    <div className="absolute top-0 left-0 z-10 inline-flex items-center gap-1 rounded-br-xl bg-[#059669] px-2.5 py-1 text-[10px] font-bold text-white">
                      <i className="fa-solid fa-shield-halved text-[10px]" />
                      รับรอง
                    </div>
                  )}

                  {/* Cover Visual Zone */}
                  <Link
                    href={`/project/${project.id}`}
                    className="relative flex h-[100px] items-center justify-center bg-[#F8FAFC] border-b border-slate-900/[0.06]"
                    style={{
                      backgroundImage: 'radial-gradient(rgba(15,23,42,0.08) 1px, transparent 1px)',
                      backgroundSize: '14px 14px',
                    }}
                  >
                    <i className={`${project.industry?.icon || 'fa-solid fa-folder'} text-3xl text-slate-300`} />
                  </Link>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-3">
                    <button
                      type="button"
                      onClick={() => setQuickJoinProject(project)}
                      className="mb-1.5 text-left cursor-pointer"
                    >
                      <StarReadiness score={readiness.score} maxScore={readiness.maxScore} />
                    </button>
                    <Link href={`/project/${project.id}`} className="flex-1">
                      <h4 className="text-xs font-bold leading-snug text-[#0F172A] line-clamp-2">
                        {project.title || 'ไม่ได้ระบุชื่อโปรเจกต์'}
                      </h4>
                      <p className="mt-0.5 text-[10px] text-slate-500 truncate">{cleanIndName}</p>
                    </Link>

                    <div className="mt-2.5 flex items-center justify-between border-t border-slate-900/[0.06] pt-2.5">
                      <span className="text-xs font-black text-[#0F172A] tabular-nums">
                        {typeof project.budgetSatang === 'number' && project.budgetSatang > 0
                          ? `฿${(project.budgetSatang / 100).toLocaleString()}`
                          : 'ร่วมทุน'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuickJoinProject(project)}
                        aria-label={`ขอร่วมทีม ${project.title || ''}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-900/15 bg-white text-[#0F172A] transition hover:border-[#FF1A1A] hover:bg-[#FF1A1A] hover:text-white cursor-pointer"
                      >
                        <i className="fa-solid fa-plus text-[11px]" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Full Projects List */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-sm font-bold text-[#0F172A]">
            {showSavedOnly ? 'โปรเจกต์ที่บันทึกไว้' : 'รายการโปรเจกต์ทั้งหมด'}
          </h3>
          <span className="text-[11px] font-bold text-slate-500 tabular-nums">
            {displayedProjects.length} รายการ
          </span>
        </div>

        {displayedProjects.length === 0 ? (
          <div className="rounded-[22px] border border-slate-900/10 bg-white p-8 text-center shadow-2xs">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-50">
              <i className="fa-solid fa-layer-group text-xl text-slate-300" />
            </div>
            <h4 className="mb-1 text-sm font-bold text-[#0F172A]">
              {showSavedOnly
                ? 'ยังไม่มีโปรเจกต์ที่บันทึกไว้'
                : selectedIndustryId !== 'ALL'
                ? 'ยังไม่มีโปรเจกต์ในหมวดนี้'
                : 'ยังไม่มีโปรเจกต์ในระบบ'}
            </h4>
            <p className="mb-4 text-xs text-slate-500">
              {showSavedOnly
                ? 'กดรูปหัวใจบนการ์ดโปรเจกต์เพื่อเก็บไว้ดูภายหลัง'
                : 'ลองเลือกหมวดอื่น หรือกดดูทั้งหมดเพื่อแสดงทุกโปรเจกต์'}
            </p>
            {(showSavedOnly || selectedIndustryId !== 'ALL') && onSelectIndustry && (
              <button
                type="button"
                onClick={() => {
                  setShowSavedOnly(false);
                  onSelectIndustry('ALL');
                }}
                className="min-h-[38px] rounded-full border border-slate-900/15 bg-white px-5 text-xs font-bold text-[#0F172A] transition hover:border-slate-900/40 cursor-pointer"
              >
                ดูโปรเจกต์ทั้งหมด
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-[22px] border border-slate-900/10 bg-white divide-y divide-slate-900/[0.07]">
            {displayedProjects.map((project) => {
              const statusInfo = getProjectStatusDisplay(project.status);
              const memberCount = project._count?.members || 0;
              const isSaved = savedIds.includes(project.id);
              const readiness = computeProjectReadiness(project);

              return (
                <article key={project.id} className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${statusInfo.color}`}>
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
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <p className="text-xs font-black text-[#0F172A] leading-none tabular-nums">
                          {typeof project.budgetSatang === 'number' && project.budgetSatang > 0
                            ? `฿${(project.budgetSatang / 100).toLocaleString()}`
                            : statusInfo.text === 'เตรียมเปิดรับ'
                            ? 'เตรียมระดมทุน'
                            : 'หาทีมร่วมงาน'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSaveProject(project.id)}
                        aria-label={isSaved ? 'เลิกบันทึกโปรเจกต์' : 'บันทึกโปรเจกต์'}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-900/10 text-slate-400 transition hover:border-[#FF1A1A] cursor-pointer"
                      >
                        <i className={`${isSaved ? 'fa-solid text-[#FF1A1A]' : 'fa-regular'} fa-heart text-xs`} />
                      </button>
                    </div>
                  </div>

                  <Link href={`/project/${project.id}`} className="block">
                    <h4 className="text-sm font-bold leading-snug text-[#0F172A] line-clamp-2 hover:text-[#FF1A1A] transition-colors">
                      {project.title || 'ไม่ได้ระบุชื่อโปรเจกต์'}
                    </h4>
                  </Link>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    {project.industry && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                        <i className={`${project.industry.icon || 'fa-solid fa-briefcase'} text-[10px] text-slate-400`} />
                        {cleanIndustryName(project.industry.name)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setQuickJoinProject(project)}
                      className="cursor-pointer"
                    >
                      <StarReadiness score={readiness.score} maxScore={readiness.maxScore} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-1.5">
                        <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-slate-100">
                          {project.owner?.image ? (
                            <img src={project.owner.image} alt="Owner" className="h-full w-full object-cover" />
                          ) : (
                            <i className="fa-solid fa-user text-[10px] text-slate-400" />
                          )}
                        </div>
                        {memberCount > 1 && (
                          <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-50 text-[10px] font-bold text-slate-600 tabular-nums">
                            +{memberCount - 1}
                          </div>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        ทีม {memberCount} คน
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setQuickJoinProject(project)}
                      className="inline-flex min-h-[36px] items-center rounded-full border border-slate-900/15 bg-white px-4 text-xs font-bold text-[#0F172A] transition hover:border-[#FF1A1A] hover:text-[#FF1A1A] cursor-pointer"
                    >
                      ขอร่วมทีม
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {quickJoinProject && (
        <ProjectQuickJoinModal
          project={quickJoinProject}
          isSaved={savedIds.includes(quickJoinProject.id)}
          isSignedIn={isSignedIn}
          onToggleSave={toggleSaveProject}
          onClose={() => setQuickJoinProject(null)}
          onSuccess={(msg) => onToast?.(msg)}
        />
      )}
    </div>
  );
};
