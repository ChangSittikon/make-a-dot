'use client';

import React, { useEffect, useMemo, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { BottomTabBar } from '@/components/shared/BottomTabBar';
import ClientAuthButton from '@/components/ClientAuthButton';
import type { BountyItem, BountyFilterState } from '@/components/board/BountyListTab';
import type { ProjectItem, IndustryFilterItem } from '@/components/board/ProjectListTab';
import { BoardHeroCarousel } from '@/components/board/BoardHeroCarousel';
import type { BoardHeroStats, TopOccupationItem } from '@/components/board/BoardHeroSlides';
import { BoardSpotlightStrip } from '@/components/board/BoardSpotlightStrip';
import { BoardDemandSheet } from '@/components/board/BoardDemandSheet';
import { FeedKind, UnifiedBoardFeed, useSavedBoardIds } from '@/components/board/UnifiedBoardFeed';
import { filterPublicIndustries, getRealHotMissions } from '@/lib/project-readiness';

interface DemandApiResponse {
  summary?: {
    totalBounties?: number;
    taggedCount?: number;
    taggedPercentage?: number;
    totalPrizeTHB?: number;
  };
  topOccupations?: TopOccupationItem[];
}

function matchesBountyFilter(bounty: BountyItem, filter: BountyFilterState): boolean {
  const needle = filter.value.trim().toLowerCase();
  if (!needle) return true;

  if (filter.type === 'occupation') {
    if (bounty.occupation?.name?.toLowerCase().includes(needle)) return true;
  }
  if (filter.type === 'skill') {
    if (
      Array.isArray(bounty.requiredSkills) &&
      bounty.requiredSkills.some((rs) => rs.skillTag?.name?.toLowerCase().includes(needle))
    ) {
      return true;
    }
  }
  if (bounty.deepAttributes) {
    try {
      const parsed =
        typeof bounty.deepAttributes === 'string'
          ? JSON.parse(bounty.deepAttributes)
          : bounty.deepAttributes;
      if (filter.type === 'occupation' && Array.isArray(parsed?.targetOccupations)) {
        if (parsed.targetOccupations.some((o: { name?: string }) => o?.name?.toLowerCase().includes(needle))) {
          return true;
        }
      }
      if (filter.type === 'skill' && Array.isArray(parsed?.targetSkills)) {
        if (parsed.targetSkills.some((s: { name?: string }) => s?.name?.toLowerCase().includes(needle))) {
          return true;
        }
      }
    } catch {
      // Ignore malformed deepAttributes JSON
    }
  }
  return false;
}

function matchesBountyIndustry(bounty: BountyItem, industryId: string, industryName?: string): boolean {
  if (industryId === 'ALL') return true;
  const extended = bounty as BountyItem & { requesterIndustryId?: string | null; occupation?: { name: string; industryId?: string } };
  if (extended.requesterIndustryId === industryId) return true;
  if (extended.occupation?.industryId === industryId) return true;
  if (industryName && bounty.deepAttributes) {
    try {
      const parsed =
        typeof bounty.deepAttributes === 'string'
          ? JSON.parse(bounty.deepAttributes)
          : bounty.deepAttributes;
      if (typeof parsed?.requesterIndustryName === 'string' && parsed.requesterIndustryName.includes(industryName)) {
        return true;
      }
    } catch {
      // Ignore malformed JSON
    }
  }
  return false;
}

function BoardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawTab = searchParams.get('tab');

  const initialFeedKind: FeedKind =
    rawTab === 'BOUNTY' ? 'BOUNTY' : rawTab === 'PROJECT' ? 'PROJECT' : 'ALL';

  const [feedKind, setFeedKind] = useState<FeedKind>(initialFeedKind);
  const [searchQuery, setSearchQuery] = useState('');
  const [bountyFilter, setBountyFilter] = useState<BountyFilterState | null>(null);
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>('ALL');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [statsSheetOpen, setStatsSheetOpen] = useState(false);

  const [bounties, setBounties] = useState<BountyItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [industries, setIndustries] = useState<IndustryFilterItem[]>([]);
  const [demandData, setDemandData] = useState<DemandApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const { savedIds, toggleSaveId } = useSavedBoardIds();

  useEffect(() => {
    fetch('/api/auth/session')
      .then((res) => res.json())
      .then((data) => {
        if (data?.user?.id) setCurrentUserId(data.user.id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    async function loadAll() {
      setLoading(true);
      try {
        const [projRes, indRes, bountyRes, demandRes] = await Promise.all([
          fetch('/api/projects', { cache: 'no-store' }),
          fetch('/api/industries', { cache: 'no-store' }),
          fetch('/api/bounties', { cache: 'no-store' }),
          fetch('/api/demand', { cache: 'no-store' }),
        ]);

        const [projData, indData, bountyData, dData] = await Promise.all([
          projRes.json().catch(() => null),
          indRes.json().catch(() => null),
          bountyRes.json().catch(() => null),
          demandRes.json().catch(() => null),
        ]);

        if (!active) return;

        if (projData?.success && Array.isArray(projData.projects)) {
          setProjects(projData.projects);
        } else if (Array.isArray(projData)) {
          setProjects(projData);
        }
        if (Array.isArray(indData)) {
          setIndustries(indData);
        }
        if (bountyData?.success && Array.isArray(bountyData.bounties)) {
          setBounties(bountyData.bounties);
        }
        if (dData?.summary) {
          setDemandData(dData);
        }
      } catch (err) {
        console.error('Failed to load board data:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAll();
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const scrollToFeed = () => {
    window.setTimeout(() => {
      document.getElementById('unified-board-feed')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleToggleSave = (id: string) => {
    const msg = toggleSaveId(id);
    showToast(msg);
  };

  const handleSelectOccupation = (name: string) => {
    setBountyFilter({ type: 'occupation', value: name });
    setSelectedIndustryId('ALL');
    setShowSavedOnly(false);
    setSearchQuery('');
    setFeedKind('BOUNTY');
    scrollToFeed();
  };

  const handleSelectSkill = (name: string) => {
    setBountyFilter({ type: 'skill', value: name });
    setSelectedIndustryId('ALL');
    setShowSavedOnly(false);
    setSearchQuery('');
    setFeedKind('BOUNTY');
    scrollToFeed();
  };

  const handleSelectFeedFromHero = (kind: 'BOUNTY' | 'TAGGED' | 'PROJECT') => {
    setSelectedIndustryId('ALL');
    setShowSavedOnly(false);
    setBountyFilter(null);
    if (kind === 'TAGGED') {
      setStatsSheetOpen(true);
      return;
    }
    setFeedKind(kind);
    scrollToFeed();
  };

  const handleClearFilters = () => {
    setBountyFilter(null);
    setSelectedIndustryId('ALL');
    setShowSavedOnly(false);
    setSearchQuery('');
  };

  const handleShareBounty = async (bounty: BountyItem) => {
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'http://localhost:3000';

    const targetUrl = `${origin}/profile/bounty/${bounty.id}${
      currentUserId ? `?ref=${encodeURIComponent(currentUserId)}` : ''
    }`;

    let scoutText: string | null = null;
    if (bounty.deepAttributes) {
      try {
        const parsed =
          typeof bounty.deepAttributes === 'string'
            ? JSON.parse(bounty.deepAttributes)
            : bounty.deepAttributes;
        if (parsed?.scoutReward) scoutText = String(parsed.scoutReward);
      } catch {}
    }

    const prize =
      bounty.bountyPrizeSatang > 0
        ? `฿${(bounty.bountyPrizeSatang / 100).toLocaleString()}`
        : 'ตามตกลง';
    const scoutLine = scoutText ? `\nค่าชี้เป้า: ${scoutText}` : '';
    const desc = bounty.rawDescription || bounty.title || 'ภารกิจด่วน';
    const shareCaption = `ภารกิจด่วนจาก MAKE A DOT\nปัญหา: ${desc}\nค่าตอบแทน: ${prize}${scoutLine}\nรับงานหรือชี้เป้าคนช่วยได้ที่:\n${targetUrl}`;

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareCaption);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareCaption;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      showToast(
        currentUserId
          ? 'คัดลอกข้อความแชร์พร้อมรหัสชี้เป้าของคุณแล้ว'
          : 'คัดลอกข้อความแชร์แล้ว'
      );
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const publicIndustries = useMemo(() => filterPublicIndustries(industries), [industries]);
  const selectedIndustryName = useMemo(
    () => publicIndustries.find((ind) => ind.id === selectedIndustryId)?.name,
    [publicIndustries, selectedIndustryId]
  );

  const hotMissions = useMemo(() => getRealHotMissions(bounties), [bounties]);

  const filteredBounties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bounties.filter((b) => {
      if (bountyFilter && !matchesBountyFilter(b, bountyFilter)) return false;
      if (selectedIndustryId !== 'ALL' && !matchesBountyIndustry(b, selectedIndustryId, selectedIndustryName)) {
        return false;
      }
      if (!q) return true;
      const inDesc = b.rawDescription?.toLowerCase().includes(q) || b.title?.toLowerCase().includes(q);
      const inOcc = b.occupation?.name?.toLowerCase().includes(q);
      const inSkill =
        Array.isArray(b.requiredSkills) &&
        b.requiredSkills.some((rs) => rs.skillTag?.name?.toLowerCase().includes(q));
      return Boolean(inDesc || inOcc || inSkill);
    });
  }, [bounties, bountyFilter, selectedIndustryId, selectedIndustryName, searchQuery]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const pIndId = p.industry?.id || p.industryId || '';
      if (selectedIndustryId !== 'ALL' && pIndId !== selectedIndustryId) return false;
      if (!q) return true;
      return Boolean(
        p.title?.toLowerCase().includes(q) || p.industry?.name?.toLowerCase().includes(q)
      );
    });
  }, [projects, selectedIndustryId, searchQuery]);

  const heroStats = useMemo<BoardHeroStats>(() => {
    const openBountiesCount = bounties.filter((b) => b.status === 'OPEN').length;
    const realProjectsCount = projects.filter(
      (p) => p.isEndorsed || (p.status !== 'DRAFT' && (p.budgetSatang ?? 0) > 0)
    ).length;
    const totalPrizeFromBounties = bounties.reduce((sum, b) => sum + (b.bountyPrizeSatang || 0), 0) / 100;

    return {
      totalBounties: demandData?.summary?.totalBounties ?? bounties.length,
      openBounties: openBountiesCount,
      taggedCount: demandData?.summary?.taggedCount ?? 0,
      taggedPercentage: demandData?.summary?.taggedPercentage ?? 0,
      totalPrizeTHB: demandData?.summary?.totalPrizeTHB ?? totalPrizeFromBounties,
      activeProjects: realProjectsCount,
      totalProjects: projects.length,
      topOccupations: demandData?.topOccupations ?? [],
    };
  }, [bounties, projects, demandData]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 font-prompt sm:py-10">
      <div
        id="mad-phone-frame"
        className="relative flex h-screen w-full flex-col overflow-hidden bg-[#FAFAFB] shadow-2xl sm:h-[900px] sm:w-[430px] sm:rounded-[48px] sm:border-[14px] sm:border-black"
      >
        {/* Toast Feedback */}
        {toastMessage && (
          <div className="pointer-events-none absolute top-4 left-1/2 z-50 flex max-w-[390px] -translate-x-1/2 items-center gap-2 rounded-full bg-slate-900/95 px-4 py-2 text-xs text-white shadow-lg backdrop-blur-sm">
            <i className="fa-solid fa-circle-check shrink-0 text-xs text-emerald-400" />
            <span className="truncate">{toastMessage}</span>
          </div>
        )}

        <main className="hide-scrollbar flex-1 overflow-y-auto px-3.5 pt-4 pb-24">
          <div className="space-y-5">
            {/* Compact Search & Auth Bar */}
            <div className="flex items-center gap-1 rounded-full border border-slate-900/10 bg-white p-1 pl-3.5 shadow-2xs">
              <i className="fa-solid fa-search shrink-0 text-xs text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหางาน โปรเจกต์ อาชีพ ทักษะ..."
                className="min-w-0 flex-1 bg-transparent px-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="ล้างคำค้น"
                  className="flex h-9 w-9 shrink-0 items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <i className="fa-solid fa-xmark text-xs" />
                </button>
              )}
              <div className="shrink-0">
                <ClientAuthButton compact />
              </div>
            </div>

            {/* 1. Auto-Advancing Live Hero Carousel (Living Red Dot + Swiss Ruler) */}
            <BoardHeroCarousel
              stats={heroStats}
              onSelectOccupation={handleSelectOccupation}
              onSelectFeed={handleSelectFeedFromHero}
              onOpenFullStats={() => setStatsSheetOpen(true)}
              onOpenEcosystem={() => router.push('/ecosystem')}
            />

            {/* 2. 12-Industry Icon Strip + Real Hot Mission Highlight */}
            {!loading && (
              <BoardSpotlightStrip
                industries={publicIndustries}
                selectedIndustryId={selectedIndustryId}
                onSelectIndustry={setSelectedIndustryId}
                showSavedOnly={showSavedOnly}
                savedCount={savedIds.length}
                onToggleSavedOnly={() => setShowSavedOnly((v) => !v)}
                hotMissions={hotMissions}
              />
            )}

            {/* 3. Loading state or Unified Feed (Featured Projects + Merged Bounties & Projects) */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <i className="fa-solid fa-circle-notch fa-spin mb-3 text-3xl text-slate-300" />
                <p className="text-xs">กำลังโหลดข้อมูลสด...</p>
              </div>
            ) : (
              <UnifiedBoardFeed
                feedKind={feedKind}
                onChangeFeedKind={setFeedKind}
                projects={filteredProjects}
                allProjects={projects}
                bounties={filteredBounties}
                selectedIndustryId={selectedIndustryId}
                selectedIndustryName={selectedIndustryName}
                activeFilter={bountyFilter}
                onClearFilters={handleClearFilters}
                showSavedOnly={showSavedOnly}
                onToggleSavedOnly={() => setShowSavedOnly((v) => !v)}
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onShareBounty={handleShareBounty}
                isSignedIn={Boolean(currentUserId)}
                onToast={showToast}
              />
            )}
          </div>
        </main>

        <BottomTabBar />

        {/* Progressive Disclosure: Full Public Statistics Sheet */}
        <BoardDemandSheet
          open={statsSheetOpen}
          onClose={() => setStatsSheetOpen(false)}
          onSelectOccupation={handleSelectOccupation}
          onSelectSkill={handleSelectSkill}
        />
      </div>
    </div>
  );
}

export default function UnifiedBoardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50 text-xs text-slate-500">
          กำลังโหลด...
        </div>
      }
    >
      <BoardContent />
    </Suspense>
  );
}
