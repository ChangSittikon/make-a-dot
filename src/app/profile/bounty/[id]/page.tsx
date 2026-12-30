import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSessionUser } from '@/lib/auth-session';
import { prisma } from '@/lib/prisma';
import BountySummaryCard from '@/components/bounty/BountySummaryCard';
import StickySolverBar from '@/components/bounty/StickySolverBar';

export const dynamic = 'force-dynamic';

export default async function BountyDetailPage({ 
  params,
  searchParams,
}: { 
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ ref?: string; [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const referrerId = typeof resolvedSearchParams?.ref === 'string' ? resolvedSearchParams.ref : null;
  const user = await getSessionUser();
  
  const bountyInclude = {
    requester: true,
    occupation: true,
    workType: true,
    requiredSkills: {
      include: {
        skillTag: true,
      },
    },
    upgradeProposals: {
      include: { proposer: true },
      orderBy: { createdAt: 'desc' as const },
    },
    negotiations: {
      include: { solver: true },
      orderBy: { createdAt: 'desc' as const },
    },
  };

  const bounty = await prisma.problemNode.findUnique({
    where: { id: resolvedParams.id },
    include: bountyInclude,
  });

  if (!bounty) {
    notFound();
  }

  const isAdmin = user?.role === 'ADMIN';
  const isBountyOwner = Boolean(user && user.id === bounty.requesterId);
  const isRequester = Boolean(isBountyOwner || isAdmin);
  const prizeTHB = (bounty.bountyPrizeSatang / 100).toLocaleString();

  // Parse Step 5 targets (Occupations & Skills) for Solvers
  const targetOccupations: { id?: string; name: string }[] = [];
  const targetSkills: { id?: string; name: string }[] = [];

  if (bounty.occupation) {
    targetOccupations.push({ id: bounty.occupation.id, name: bounty.occupation.name });
  }
  if (Array.isArray(bounty.requiredSkills)) {
    bounty.requiredSkills.forEach((rs: { skillTag?: { id: string; name: string } }) => {
      if (rs.skillTag?.name) {
        targetSkills.push({ id: rs.skillTag.id, name: rs.skillTag.name });
      }
    });
  }

  if (bounty.deepAttributes) {
    try {
      const parsed = JSON.parse(bounty.deepAttributes);
      if (Array.isArray(parsed.targetOccupations)) {
        parsed.targetOccupations.forEach((occ: { id?: string; name?: string }) => {
          if (occ?.name && !targetOccupations.some((o) => o.name.toLowerCase() === occ.name!.toLowerCase())) {
            targetOccupations.push({ id: occ.id, name: occ.name });
          }
        });
      }
      if (Array.isArray(parsed.targetSkills)) {
        parsed.targetSkills.forEach((sk: { id?: string; name?: string }) => {
          if (sk?.name && !targetSkills.some((s) => s.name.toLowerCase() === sk.name!.toLowerCase())) {
            targetSkills.push({ id: sk.id, name: sk.name });
          }
        });
      }
    } catch {}
  }

  // Resolve Requester Profile (Occupation / Industry / Profile ID)
  let requesterWorkTypeName = bounty.workType?.name || "รับจ้างทั่วไป";
  let requesterIndustryName = "ก่อสร้างและอสังหาริมทรัพย์";

  if (bounty.requesterWorkTypeId) {
    const wt = await prisma.workType.findUnique({
      where: { id: bounty.requesterWorkTypeId },
      select: { name: true },
    });
    if (wt?.name) requesterWorkTypeName = wt.name;
  }

  if (bounty.requesterIndustryId) {
    const ind = await prisma.industry.findUnique({
      where: { id: bounty.requesterIndustryId },
      select: { name: true },
    });
    if (ind?.name) requesterIndustryName = ind.name;
  }

  let scoutReward: string | undefined = undefined;
  if (bounty.deepAttributes) {
    try {
      const parsed = JSON.parse(bounty.deepAttributes);
      if (parsed.scoutReward) scoutReward = parsed.scoutReward;
      if (parsed.requesterWorkTypeName) requesterWorkTypeName = parsed.requesterWorkTypeName;
      if (parsed.requesterIndustryName) requesterIndustryName = parsed.requesterIndustryName;
      if (parsed.cascadeValue?.requesterWorkTypeName) requesterWorkTypeName = parsed.cascadeValue.requesterWorkTypeName;
      if (parsed.cascadeValue?.requesterIndustryName) requesterIndustryName = parsed.cascadeValue.requesterIndustryName;
    } catch {}
  }

  const rewardText =
    bounty.bountyType === "CASH"
      ? `฿${prizeTHB}`
      : bounty.bountyDescription || (bounty.bountyPrizeSatang > 0 ? `฿${prizeTHB}` : "ตามตกลง");

  const statusLabel =
    bounty.status === "OPEN"
      ? "พร้อมส่งตัว"
      : bounty.status === "MATCHING"
      ? "กำลังจับคู่"
      : bounty.status === "NEGOTIATING"
      ? "กำลังเจรจา"
      : bounty.status === "ACTIVE"
      ? "กำลังดำเนินการ"
      : bounty.status === "COMPLETED"
      ? "สำเร็จ"
      : "พร้อมส่งตัว";

  const requesterProfileId = bounty.requester?.id || bounty.requesterId || user?.id || bounty.id;

  // Read impactScale directly from the bounty record
  const bountyImpactScale = (bounty as Record<string, unknown>).impactScale as string | undefined;

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 font-prompt sm:py-10">
      <div 
        id="mobile-phone-frame"
        className="w-full h-screen sm:w-[430px] sm:h-[900px] sm:rounded-[48px] sm:border-[14px] sm:border-black bg-brand-gray-light relative flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/board" className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition">
              <i className="fa-solid fa-arrow-left"></i>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-none mb-1">รายละเอียดงาน</h1>
              <p className="text-xs text-gray-500 leading-none">Quest Detail</p>
            </div>
          </div>
        </div>
        
        <main className="flex-1 overflow-y-auto hide-scrollbar p-5">
          <div className="mx-auto flex flex-col gap-5">
            {/* ใบสรุปงาน (Summary Card) */}
            <BountySummaryCard
              bountyId={bounty.id}
              statusLabel={statusLabel}
              rawDescription={bounty.rawDescription}
              requesterName={bounty.requester?.name || undefined}
              requesterProfileId={requesterProfileId}
              requesterWorkTypeName={requesterWorkTypeName}
              requesterIndustryName={requesterIndustryName}
              targetOccupations={targetOccupations}
              targetSkills={targetSkills}
              rewardText={rewardText}
              impactScale={bountyImpactScale || "LOCAL"}
              isRequester={isRequester}
              isConfirmed={true}
              profileUrl="/profile"
              scoutReward={scoutReward}
              currentUserId={user?.id || null}
            />
          </div>
        </main>

        {/* Sticky Bottom Bar for Instant Action (Always visible at bottom) */}
        <StickySolverBar
          bountyId={bounty.id}
          initialPrizeTHB={bounty.bountyPrizeSatang / 100}
          prizeText={rewardText}
          bountyStatus={bounty.status}
          currentUserRole={user?.role || "USER"}
          referrerId={referrerId}
          rawDescription={bounty.rawDescription}
          targetOccupations={targetOccupations}
          targetSkills={targetSkills}
          myNegotiationStatus={
            bounty.negotiations?.find((n) => n.solverId === user?.id)?.status || null
          }
        />
      </div>
    </div>
  );
}