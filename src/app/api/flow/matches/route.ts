export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const industryId = searchParams.get('industryId')?.trim() || '';
    const q = searchParams.get('q')?.trim() || '';

    const [users, projects, quests] = await Promise.all([
      prisma.user.findMany({
        orderBy: [{ isVerified: 'desc' }, { trustScore: 'desc' }, { createdAt: 'desc' }],
        take: 4,
        select: {
          id: true,
          name: true,
          role: true,
          isVerified: true,
          avatarUrl: true,
          image: true,
          trustScore: true,
        },
      }),
      prisma.project.findMany({
        where: {
          ...(industryId ? { industryId } : {}),
          status: { in: ['ACTIVE', 'HOT_MISSION', 'DRAFT'] },
          ...(q
            ? {
                OR: [
                  { title: { contains: q } },
                  { description: { contains: q } },
                ],
              }
            : {}),
        },
        orderBy: { updatedAt: 'desc' },
        take: 3,
        select: {
          id: true,
          title: true,
          status: true,
          budgetSatang: true,
          province: true,
          industry: { select: { name: true } },
        },
      }),
      prisma.problemNode.findMany({
        where: {
          ...(industryId ? { requesterIndustryId: industryId } : {}),
          status: { in: ['OPEN', 'MATCHING', 'NEGOTIATING'] },
          ...(q
            ? {
                OR: [
                  { rawDescription: { contains: q } },
                  { problemCategory: { contains: q } },
                ],
              }
            : {}),
        },
        orderBy: { createdAt: 'desc' },
        take: 3,
        select: {
          id: true,
          rawDescription: true,
          problemCategory: true,
          bountyPrizeSatang: true,
          bountyType: true,
          urgencyState: true,
        },
      }),
    ]);

    const roleLabelMap: Record<string, string> = {
      ADMIN: 'ผู้ดูแลระบบ',
      DIRECTOR: 'Director วงการ',
      PROFESSIONAL: 'ผู้เชี่ยวชาญยืนยันแล้ว',
      GUARANTOR: 'ผู้ค้ำประกัน',
      USER: 'สมาชิกพร้อมร่วมงาน',
    };

    const matches = [
      ...projects.map((p) => ({
        id: `proj-${p.id}`,
        kind: 'PROJECT' as const,
        name: p.title,
        tags: `${p.industry?.name || 'โปรเจกต์'}${p.province ? ` · ${p.province}` : ''} · งบ ฿${Math.round(p.budgetSatang / 100).toLocaleString('th-TH')}`,
        href: `/project/${p.id}`,
        verified: p.status === 'ACTIVE' || p.status === 'HOT_MISSION',
        avatarUrl: undefined as string | undefined,
      })),
      ...quests.map((item) => ({
        id: `quest-${item.id}`,
        kind: 'QUEST' as const,
        name: item.rawDescription.split('\n')[0].slice(0, 60),
        tags: `${item.problemCategory || 'ภารกิจเปิดรับ'} · รางวัล ฿${Math.round(item.bountyPrizeSatang / 100).toLocaleString('th-TH')}`,
        href: `/quest/${item.id}`,
        verified: item.urgencyState === 'HOT_MISSION',
        avatarUrl: undefined as string | undefined,
      })),
      ...users.slice(0, 2).map((u) => ({
        id: `user-${u.id}`,
        kind: 'USER' as const,
        name: u.name || 'สมาชิก Make a Dot',
        tags: `${roleLabelMap[u.role] || 'สมาชิก'} · ความเชื่อมั่น ${u.trustScore}`,
        href: '/board',
        verified: u.isVerified,
        avatarUrl: u.avatarUrl || u.image || undefined,
      })),
    ].slice(0, 4);

    return NextResponse.json({
      success: true,
      matches,
      counts: {
        projects: projects.length,
        quests: quests.length,
        users: users.length,
      },
    });
  } catch (error) {
    console.error('[GET /api/flow/matches]', error);
    return NextResponse.json(
      { success: false, error: 'ไม่สามารถดึงรายการที่ตรงกันได้' },
      { status: 500 }
    );
  }
}
