export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth-session';

const approveSchema = z.object({
  signerRole: z.enum(['OWNER', 'CONTRACTOR', 'DIRECTOR']),
  rail: z
    .enum(['HYBRID_4_RAIL', 'BANK_TRANSFER', 'FIELD_CASH', 'USDT_SMART_VAULT', 'DOT_COIN'])
    .default('BANK_TRANSFER'),
  note: z.string().max(300).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getSessionUser();
    if (!actor) {
      return NextResponse.json(
        { success: false, error: 'กรุณาเข้าสู่ระบบก่อนลงนามอนุมัติงวดงาน' },
        { status: 401 }
      );
    }

    const { id: milestoneId } = await params;
    const body = await request.json();
    const parsed = approveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'ข้อมูลการลงนามไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const milestone = await tx.milestone.findUnique({
        where: { id: milestoneId },
        include: {
          escrow: {
            include: {
              milestones: true,
              project: {
                include: {
                  members: { select: { userId: true } },
                  industry: { include: { domainDirector: true } },
                },
              },
            },
          },
          approvals: true,
          defects: true,
          evidences: true,
        },
      });

      if (!milestone) {
        return { ok: false as const, status: 404, error: 'ไม่พบงวดงานนี้' };
      }

      const isAuthorized =
        actor.role === 'ADMIN' ||
        milestone.escrow.project.ownerId === actor.id ||
        milestone.escrow.project.members.some((m) => m.userId === actor.id) ||
        milestone.escrow.project.industry?.domainDirector?.userId === actor.id;

      if (!isAuthorized) {
        return {
          ok: false as const,
          status: 403,
          error: 'เฉพาะผู้เกี่ยวข้องในโครงการหรือ Director จึงจะลงนามได้',
        };
      }

      const blockingDefects = milestone.defects.filter(
        (d) => d.status === 'OPEN' && (d.severity === 'HIGH' || d.severity === 'CRITICAL')
      );

      if (blockingDefects.length > 0) {
        return {
          ok: false as const,
          status: 409,
          error: `ยังปลดจ่ายไม่ได้: มีจุดแก้ไขระดับสูง/เร่งด่วนค้างอยู่ ${blockingDefects.length} รายการ`,
        };
      }

      const alreadySignedRole = milestone.approvals.some(
        (a) => a.signerRole === parsed.data.signerRole
      );
      if (alreadySignedRole) {
        return {
          ok: false as const,
          status: 409,
          error: `ฝ่าย ${parsed.data.signerRole} ลงนามงวดนี้ไปแล้ว`,
        };
      }

      const willReachTwoOfThree = milestone.approvals.length + 1 >= 2;

      if (
        willReachTwoOfThree &&
        parsed.data.rail === 'FIELD_CASH' &&
        milestone.evidences.length === 0
      ) {
        return {
          ok: false as const,
          status: 409,
          error: 'ช่องทางเงินสดมีพยานพื้นที่ต้องแนบรูปถ่ายหรือหลักฐานก่อนปลดจ่ายงวด',
        };
      }

      const approval = await tx.milestoneApproval.create({
        data: {
          milestoneId,
          approverId: actor.id,
          signerRole: parsed.data.signerRole,
          rail: parsed.data.rail,
          note: parsed.data.note?.trim() || null,
        },
        include: { approver: { select: { name: true } } },
      });

      const approvalCount = milestone.approvals.length + 1;
      const releasedNow =
        approvalCount >= 2 &&
        milestone.status !== 'RELEASED' &&
        milestone.status !== 'APPROVED';

      const updatedMilestone = await tx.milestone.update({
        where: { id: milestoneId },
        data: releasedNow
          ? {
              status: 'RELEASED',
              approvedById: actor.id,
              approvedAt: new Date(),
              releasedAt: new Date(),
            }
          : {
              status: milestone.status === 'LOCKED' ? 'PENDING_REVIEW' : milestone.status,
            },
      });

      const allMilestones = milestone.escrow.milestones.map((m) =>
        m.id === milestoneId ? updatedMilestone : m
      );
      const releasedSatang = allMilestones
        .filter((m) => m.status === 'RELEASED' || m.status === 'APPROVED')
        .reduce((sum, m) => sum + m.amountSatang, 0);
      const allReleased = allMilestones.every(
        (m) => m.status === 'RELEASED' || m.status === 'APPROVED'
      );

      const updatedEscrow = await tx.escrowVault.update({
        where: { id: milestone.escrowId },
        data: {
          releasedSatang,
          paymentMethod: parsed.data.rail,
          status: allReleased
            ? 'FULLY_RELEASED'
            : releasedSatang > 0
            ? 'PARTIALLY_RELEASED'
            : milestone.escrow.status,
        },
      });

      if (releasedNow) {
        await tx.agentLog.create({
          data: {
            action: 'MILESTONE_2OF3_RELEASED',
            decisionType: 'EXECUTION',
            relatedDotCode: 'DOT012',
            status: 'SUCCESS',
            details: `ปลดจ่ายงวด "${milestone.title}" (${parsed.data.rail}) หลังลงนามครบ ${approvalCount}/3 ฝ่าย`,
            payload: JSON.stringify({
              escrowId: milestone.escrowId,
              milestoneId,
              amountSatang: milestone.amountSatang,
              rail: parsed.data.rail,
              signerRole: parsed.data.signerRole,
            }),
          },
        });
      }

      return {
        ok: true as const,
        status: 201,
        approval,
        approvalCount,
        releasedNow,
        milestone: updatedMilestone,
        escrow: updatedEscrow,
      };
    });

    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(
      {
        success: true,
        approval: result.approval,
        approvalCount: result.approvalCount,
        releasedNow: result.releasedNow,
        milestone: result.milestone,
        escrow: result.escrow,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[POST /api/milestones/[id]/approve]', error);
    return NextResponse.json(
      { success: false, error: 'บันทึกการลงนามงวดงานไม่สำเร็จ' },
      { status: 500 }
    );
  }
}
