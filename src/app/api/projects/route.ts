export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth-session';
import { createProjectSchema } from '@/lib/validations';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const industryId = searchParams.get('industryId');

  try {
    const projects = await prisma.project.findMany({
      where: industryId ? { industryId } : undefined,
      include: {
        industry: {
          select: {
            id: true,
            name: true,
            icon: true,
            order: true,
          }
        },
        owner: {
          select: {
            id: true,
            name: true,
            image: true,
            trustScore: true,
          }
        },
        escrow: {
          select: {
            id: true,
            status: true,
          }
        },
        guarantor: {
          select: {
            id: true,
            status: true,
          }
        },
        _count: {
          select: {
            members: true,
            endorsements: true,
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json({ success: true, projects });
  } catch (error) {
    console.error('[GET /api/projects] Failed:', error);
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const actor = await getSessionUser();
    if (!actor) {
      return NextResponse.json(
        { success: false, error: 'กรุณาเข้าสู่ระบบก่อนสร้างโปรเจกต์' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = createProjectSchema.safeParse(body);
    
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.format() }, { status: 400 });
    }

    const data = parsed.data;
    const ownerId = actor.role === 'ADMIN' && data.ownerId ? data.ownerId : actor.id;

    // Resolve valid Industry (use requested industryId if it exists, otherwise default to first seeded industry)
    let resolvedIndustryId = data.industryId;
    if (resolvedIndustryId) {
      const found = await prisma.industry.findUnique({
        where: { id: resolvedIndustryId },
        select: { id: true },
      });
      if (!found) resolvedIndustryId = undefined;
    }
    if (!resolvedIndustryId) {
      const fallbackIndustry = await prisma.industry.findFirst({
        where: { parentId: null },
        orderBy: { order: 'asc' },
        select: { id: true },
      });
      if (!fallbackIndustry) {
        return NextResponse.json(
          { success: false, error: 'ไม่พบหมวดอุตสาหกรรมในระบบ' },
          { status: 400 }
        );
      }
      resolvedIndustryId = fallbackIndustry.id;
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Project
      const project = await tx.project.create({
        data: {
          title: data.title.trim(),
          description: data.description,
          industryId: resolvedIndustryId,
          ownerId,
          status: data.status ?? 'DRAFT',
          projectBlueprint: data.projectBlueprint,
          budgetSatang: data.budgetSatang ?? 0,
          province: data.province,
          district: data.district,
          latitude: data.latitude,
          longitude: data.longitude,
        },
      });

      // 2. Create ProjectMember for Owner (100% revShare initially)
      await tx.projectMember.create({
        data: {
          projectId: project.id,
          userId: ownerId,
          role: 'OWNER',
          revSharePercentage: 10000, // 100%
          status: 'ACCEPTED',
          joinedAt: new Date()
        }
      });

      // 3. Create Draft Canvas
      await tx.collaborationCanvas.create({
        data: {
          projectId: project.id,
          proposerId: ownerId,
          splitType: 'REVENUE_SHARE',
          status: 'DRAFT',
          smartSummary: 'ฉบับร่างเริ่มต้น — เพิ่มทรัพยากรและทีมร่วมทำเพื่อคำนวณสัดส่วนอัตโนมัติ'
        }
      });

      // Fetch the full project to return
      return await tx.project.findUnique({
        where: { id: project.id },
        include: {
          industry: { select: { id: true, name: true } },
          members: true,
          canvas: true
        }
      });
    });

    return NextResponse.json({ success: true, ...result, project: result }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/projects] Failed:', error);
    return NextResponse.json({ success: false, error: 'Failed to create project' }, { status: 500 });
  }
}
