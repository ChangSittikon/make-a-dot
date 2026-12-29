import { prisma } from "@/lib/prisma";

interface TargetItem {
  id?: string;
  name: string;
}

export async function buildDemandAnalytics(options: { includeAdminFields: boolean }) {
  const { includeAdminFields } = options;

  const [problemNodes, industries, workTypes] = await Promise.all([
    prisma.problemNode.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        requester: {
          select: includeAdminFields
            ? {
                id: true,
                name: true,
                email: true,
                image: true,
                trustScore: true,
                role: true,
              }
            : {
                id: true,
                name: true,
                image: true,
                trustScore: true,
                role: true,
              },
        },
        occupation: {
          include: {
            industry: { select: { id: true, name: true } },
          },
        },
        requiredSkills: {
          include: {
            skillTag: true,
          },
        },
        ...(includeAdminFields
          ? {
              solver: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                  email: true,
                },
              },
              upgradeProposals: {
                select: {
                  id: true,
                  status: true,
                  proposedRole: true,
                  proposer: {
                    select: { name: true },
                  },
                },
              },
              resources: true,
              matchLogs: {
                select: {
                  id: true,
                  matchScore: true,
                  matchReason: true,
                  status: true,
                  solver: { select: { name: true } },
                },
              },
            }
          : {
              upgradeProposals: {
                select: { id: true },
              },
              solver: {
                select: { id: true },
              },
              resources: {
                select: { id: true },
              },
            }),
      },
    }),
    prisma.industry.findMany({ select: { id: true, name: true } }),
    prisma.workType.findMany({ select: { id: true, name: true } }),
  ]);

  const industryMap = new Map(industries.map((i) => [i.id, i.name]));
  const workTypeMap = new Map(workTypes.map((w) => [w.id, w.name]));

  let totalPrizeSatang = 0;
  let taggedCount = 0;
  const occupationCountMap: Record<string, { name: string; count: number; industryName?: string }> = {};
  const skillCountMap: Record<string, { name: string; count: number }> = {};
  const statusMap: Record<string, number> = {};
  const urgencyMap: Record<string, number> = {};
  const rewardTypeMap: Record<string, number> = {};
  const requesterIndustryMap: Record<string, number> = {};

  const formattedBounties = problemNodes.map((node) => {
    totalPrizeSatang += node.bountyPrizeSatang || 0;
    statusMap[node.status] = (statusMap[node.status] || 0) + 1;
    urgencyMap[node.urgencyState] = (urgencyMap[node.urgencyState] || 0) + 1;
    rewardTypeMap[node.bountyType] = (rewardTypeMap[node.bountyType] || 0) + 1;

    const targetOccupations: TargetItem[] = [];
    const targetSkills: TargetItem[] = [];
    let customTags: string[] = [];

    if (node.occupation) {
      targetOccupations.push({
        id: node.occupation.id,
        name: node.occupation.name,
      });
    }

    if (Array.isArray(node.requiredSkills)) {
      node.requiredSkills.forEach((rs) => {
        if (rs.skillTag?.name) {
          targetSkills.push({
            id: rs.skillTag.id,
            name: rs.skillTag.name,
          });
        }
      });
    }

    if (node.deepAttributes) {
      try {
        const parsed = JSON.parse(node.deepAttributes);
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
        if (Array.isArray(parsed.customTags)) {
          customTags = parsed.customTags;
        }
      } catch {
        // Ignore malformed deepAttributes JSON
      }
    }

    const isTagged = targetOccupations.length > 0 || targetSkills.length > 0;
    if (isTagged) taggedCount++;

    targetOccupations.forEach((occ) => {
      const key = occ.name.trim();
      if (!occupationCountMap[key]) {
        occupationCountMap[key] = {
          name: key,
          count: 0,
          industryName: node.occupation?.industry?.name,
        };
      }
      occupationCountMap[key].count += 1;
    });

    targetSkills.forEach((sk) => {
      const key = sk.name.trim();
      if (!skillCountMap[key]) {
        skillCountMap[key] = { name: key, count: 0 };
      }
      skillCountMap[key].count += 1;
    });

    const reqIndustryName = node.requesterIndustryId
      ? industryMap.get(node.requesterIndustryId) || "ไม่ระบุวงการ"
      : "ไม่ระบุวงการ";
    requesterIndustryMap[reqIndustryName] = (requesterIndustryMap[reqIndustryName] || 0) + 1;

    const reqWorkTypeName = node.requesterWorkTypeId
      ? workTypeMap.get(node.requesterWorkTypeId) || "ไม่ระบุประเภทงาน"
      : "ไม่ระบุประเภทงาน";

    const base = {
      id: node.id,
      rawDescription: node.rawDescription,
      problemCategory: node.problemCategory,
      status: node.status,
      urgencyState: node.urgencyState,
      bountyType: node.bountyType,
      bountyPrizeSatang: node.bountyPrizeSatang,
      bountyDescription: node.bountyDescription,
      requester: node.requester
        ? includeAdminFields
          ? node.requester
          : {
              id: node.requester.id,
              name: node.requester.name,
              image: node.requester.image,
              trustScore: node.requester.trustScore,
              role: node.requester.role,
            }
        : null,
      requesterIndustryName: reqIndustryName,
      requesterWorkTypeName: reqWorkTypeName,
      targetOccupations,
      targetSkills,
      customTags,
      isTagged,
      upgradeProposalsCount: Array.isArray(node.upgradeProposals) ? node.upgradeProposals.length : 0,
      resourcesCount: Array.isArray(node.resources) ? node.resources.length : 0,
      hasSolver: Boolean(node.solver),
      createdAt: node.createdAt,
    };

    if (!includeAdminFields) {
      return base;
    }

    return {
      ...base,
      solver: node.solver,
      upgradeProposals: node.upgradeProposals,
      matchLogs: "matchLogs" in node ? node.matchLogs : [],
    };
  });

  const publicBounties = includeAdminFields
    ? formattedBounties
    : formattedBounties.filter((b) => ["OPEN", "MATCHING", "NEGOTIATING"].includes(b.status));

  const totalCount = problemNodes.length;
  const topOccupations = Object.values(occupationCountMap)
    .sort((a, b) => b.count - a.count)
    .map((item) => ({
      ...item,
      percentage: totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 0,
    }));

  const topSkills = Object.values(skillCountMap)
    .sort((a, b) => b.count - a.count)
    .map((item) => ({
      ...item,
      percentage: totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 0,
    }));

  return {
    summary: {
      totalBounties: totalCount,
      taggedCount,
      taggedPercentage: totalCount > 0 ? Math.round((taggedCount / totalCount) * 100) : 0,
      totalPrizeSatang,
      totalPrizeTHB: totalPrizeSatang / 100,
      statusCounts: statusMap,
      urgencyCounts: urgencyMap,
      rewardTypeCounts: rewardTypeMap,
      requesterIndustryCounts: requesterIndustryMap,
    },
    topOccupations,
    topSkills,
    bounties: publicBounties,
  };
}
