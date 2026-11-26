export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ vaultId: string, milestoneId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { vaultId, milestoneId } = await params;

    const actor = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, role: true },
    });

    const result = await prisma.$transaction(async (tx) => {
      const escrow = await tx.escrowVault.findUnique({
        where: { id: vaultId },
        include: {
          milestones: true,
          project: {
            include: { industry: { include: { domainDirector: true } } },
          },
        },
      });

      if (!escrow) {
        return { error: 'Escrow not found', status: 404 as const };
      }

      const isAuthorized =
        actor?.role === 'ADMIN' ||
        escrow.project.ownerId === session.user.id ||
        escrow.project.industry?.domainDirector?.userId === session.user.id;

      if (!isAuthorized) {
        return { error: 'Forbidden', status: 403 as const };
      }

      const existingMilestone = escrow.milestones.find((m) => m.id === milestoneId);
      if (!existingMilestone) {
        return { error: 'Milestone does not belong to this vault', status: 404 as const };
      }

      if (existingMilestone.status === 'APPROVED' || existingMilestone.status === 'RELEASED') {
        return { error: 'Milestone already approved', status: 409 as const };
      }

      const milestone = await tx.milestone.update({
        where: { id: milestoneId },
        data: {
          status: 'APPROVED',
          approvedById: session.user.id,
          approvedAt: new Date(),
          releasedAt: new Date(),
        },
      });

      const allApproved = escrow.milestones.every((m) =>
        m.id === milestoneId ? true : m.status === 'APPROVED' || m.status === 'RELEASED'
      );
      const newReleasedSatang = escrow.releasedSatang + milestone.amountSatang;

      await tx.escrowVault.update({
        where: { id: vaultId },
        data: {
          releasedSatang: newReleasedSatang,
          status: allApproved ? 'FULLY_RELEASED' : 'PARTIALLY_RELEASED',
        },
      });

      const proportion =
        escrow.totalAmountSatang > 0 ? milestone.amountSatang / escrow.totalAmountSatang : 0;
      const proportionalDirectorFee = Math.floor(escrow.directorFeeSatang * proportion);

      const directorId = escrow.project?.industry?.domainDirector?.id;
      if (directorId && proportionalDirectorFee > 0) {
        await tx.domainDirector.update({
          where: { id: directorId },
          data: {
            totalEarnedSatang: { increment: proportionalDirectorFee },
          },
        });
      }

      return { milestone, status: 200 as const };
    });

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json(result.milestone);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to approve milestone' }, { status: 500 });
  }
}
