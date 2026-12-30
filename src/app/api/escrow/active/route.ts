export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId')?.trim() || '';

    const includeSpec = {
      project: {
        select: {
          id: true,
          title: true,
          status: true,
          budgetSatang: true,
          province: true,
          boqDocuments: {
            orderBy: { updatedAt: 'desc' as const },
            take: 1,
            select: {
              id: true,
              projectCode: true,
              formVersion: true,
              directCostSatang: true,
              netTotalWithVatSatang: true,
            },
          },
        },
      },
      milestones: {
        orderBy: { order: 'asc' as const },
        include: {
          evidences: {
            orderBy: { createdAt: 'desc' as const },
            select: {
              id: true,
              kind: true,
              rail: true,
              fileName: true,
              fileUrl: true,
              mimeType: true,
              sizeBytes: true,
              note: true,
              witnessOtpCode: true,
              createdAt: true,
              uploadedBy: { select: { name: true } },
            },
          },
          defects: {
            orderBy: { createdAt: 'desc' as const },
            select: {
              id: true,
              title: true,
              locationNote: true,
              severity: true,
              status: true,
              photoUrl: true,
              resolutionNote: true,
              createdAt: true,
              resolvedAt: true,
              reportedBy: { select: { name: true } },
            },
          },
          approvals: {
            orderBy: { approvedAt: 'asc' as const },
            select: {
              id: true,
              signerRole: true,
              rail: true,
              note: true,
              approvedAt: true,
              approver: { select: { name: true } },
            },
          },
        },
      },
    };

    const vaults = await prisma.escrowVault.findMany({
      ...(projectId ? { where: { projectId } } : {}),
      orderBy: { updatedAt: 'desc' },
      take: 5,
      include: includeSpec,
    });

    const active =
      vaults.find((v) => v.project.boqDocuments.length > 0) ?? vaults[0] ?? null;

    if (!active) {
      return NextResponse.json({
        success: true,
        vault: null,
        vaultCount: 0,
      });
    }

    const totalOpenDefects = active.milestones.reduce(
      (sum, m) => sum + m.defects.filter((d) => d.status === 'OPEN').length,
      0
    );
    const totalEvidence = active.milestones.reduce((sum, m) => sum + m.evidences.length, 0);

    return NextResponse.json({
      success: true,
      vaultCount: vaults.length,
      vault: {
        ...active,
        totalOpenDefects,
        totalEvidence,
      },
    });
  } catch (error) {
    console.error('[GET /api/escrow/active]', error);
    return NextResponse.json(
      { success: false, error: 'ไม่สามารถโหลดข้อมูลคลังพักมูลค่าได้' },
      { status: 500 }
    );
  }
}
