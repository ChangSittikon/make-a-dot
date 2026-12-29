export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { getCurrentUser } from '@/lib/auth-mock';
import { aggregateByDivision, build7MilestonePlan, extractOwnerScopeItems } from '@/lib/boq/compare';

const escrowPlanSchema = z.object({
  paymentMethod: z
    .enum(['HYBRID_4_RAIL', 'BANK_TRANSFER', 'FIELD_CASH', 'USDT_SMART_VAULT', 'DOT_COIN'])
    .default('HYBRID_4_RAIL'),
  mode: z.enum(['PREVIEW', 'COMMIT']).default('PREVIEW'),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = escrowPlanSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'ข้อมูลแผนงวดเงินไม่ถูกต้อง', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const doc = await prisma.boqDocument.findUnique({
      where: { id },
      include: {
        lines: {
          select: {
            lineId: true,
            divisionCode: true,
            materialTotalSatang: true,
            laborTotalSatang: true,
            lineTotalSatang: true,
            confidence: true,
          },
        },
        project: {
          include: {
            escrow: {
              include: { milestones: { orderBy: { order: 'asc' } } },
            },
          },
        },
      },
    });

    if (!doc) {
      return NextResponse.json({ success: false, error: 'ไม่พบเอกสาร BOQ นี้' }, { status: 404 });
    }

    const ownerScopeItems = extractOwnerScopeItems(doc.rawPayloadJson);
    const ownerIdSet = new Set(ownerScopeItems.map((x) => x.lineId));
    const divisions = aggregateByDivision(
      doc.lines.map((l) => ({ ...l, byOwner: ownerIdSet.has(l.lineId) })),
      doc.schemaVersion
    );
    const plan = build7MilestonePlan(
      divisions,
      doc.directCostSatang,
      doc.netTotalWithVatSatang,
      parsed.data.paymentMethod,
      ownerScopeItems
    );

    if (parsed.data.mode === 'PREVIEW') {
      return NextResponse.json({ success: true, mode: 'PREVIEW', plan });
    }

    // COMMIT mode: create linked Project (if missing) + EscrowVault + 7 Milestones
    const session = await auth();
    let actor = session?.user?.id
      ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true } })
      : null;
    if (!actor) {
      const mock = await getCurrentUser();
      actor = mock ? { id: mock.id } : null;
    }
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    if (doc.project?.escrow) {
      return NextResponse.json(
        {
          success: true,
          alreadyExists: true,
          projectId: doc.project.id,
          escrow: doc.project.escrow,
          plan,
        },
        { status: 200 }
      );
    }

    const industry =
      (await prisma.industry.findFirst({
        where: { name: { contains: 'ก่อสร้าง' } },
        include: { domainDirector: true },
      })) ??
      (await prisma.industry.findFirst({
        include: { domainDirector: true },
      }));

    if (!industry) {
      return NextResponse.json({ success: false, error: 'ไม่พบหมวดอุตสาหกรรมในระบบ' }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      let projectId = doc.projectId;
      if (!projectId) {
        const project = await tx.project.create({
          data: {
            title: `${doc.projectName} (BF-1 ${doc.projectCode})`,
            description: `นำเข้าจาก ${doc.sourceApp} · จังหวัด ${doc.tpsoProvinceName} (${doc.pricePeriod}) · ต้นทุนตรง ฿${(doc.directCostSatang / 100).toLocaleString('en-US')}`,
            industryId: industry.id,
            ownerId: actor.id,
            status: 'ACTIVE',
            budgetSatang: doc.netTotalWithVatSatang,
            fundingGoalSatang: doc.directCostSatang,
            province: doc.tpsoProvinceName,
          },
        });
        projectId = project.id;

        await tx.projectMember.create({
          data: {
            projectId,
            userId: actor.id,
            role: 'OWNER',
            revSharePercentage: 10000,
            status: 'ACCEPTED',
            joinedAt: new Date(),
          },
        });

        await tx.collaborationCanvas.create({
          data: {
            projectId,
            proposerId: actor.id,
            splitType: 'HYBRID',
            hasBreakeven: true,
            breakevenAmountSatang: doc.directCostSatang,
            breakevenRecipientId: actor.id,
            status: 'DRAFT',
            smartSummary: `Layer 1 ต้นทุนตรง BF-1 ฿${(doc.directCostSatang / 100).toLocaleString('en-US')} • Layer 2 กำไร/ค่าดำเนินการ ฿${(plan.layer2SpreadSatang / 100).toLocaleString('en-US')}`,
          },
        });

        await tx.boqDocument.update({
          where: { id: doc.id },
          data: { projectId },
        });
      }

      const platformFeeSatang = plan.ubsShareSatang + plan.directorGovSatang + plan.juryPoolSatang;
      const directorFeeSatang = plan.directorGovSatang;

      const escrow = await tx.escrowVault.create({
        data: {
          projectId,
          totalAmountSatang: doc.directCostSatang,
          paymentMethod: parsed.data.paymentMethod,
          status: 'PENDING',
          platformFeeSatang,
          directorFeeSatang,
          milestones: {
            create: plan.milestones.map((m) => ({
              title: m.title,
              description: `หมวด BF-1: ${m.divisions.join(', ')} • ${m.railHint}${m.capWarning ? ` • คำเตือน: ${m.capWarning}` : ''}`,
              amountSatang: m.amountSatang,
              order: m.order,
              status: 'LOCKED',
            })),
          },
        },
        include: {
          milestones: { orderBy: { order: 'asc' } },
        },
      });

      return { projectId, escrow };
    });

    return NextResponse.json(
      {
        success: true,
        alreadyExists: false,
        projectId: result.projectId,
        escrow: result.escrow,
        plan,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[POST /api/boq/[id]/escrow-plan]', error);
    return NextResponse.json({ success: false, error: 'Failed to create escrow plan' }, { status: 500 });
  }
}
