export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        industry: { select: { id: true, name: true } },
        members: {
          include: {
            user: {
              select: { id: true, name: true, avatarUrl: true, image: true, role: true, isVerified: true },
            },
          },
        },
        canvas: { include: { resources: true } },
        escrow: {
          include: {
            milestones: {
              orderBy: { order: 'asc' },
              include: {
                evidences: {
                  orderBy: { createdAt: 'desc' },
                  include: { uploadedBy: { select: { name: true } } },
                },
                defects: {
                  orderBy: { createdAt: 'desc' },
                  include: { reportedBy: { select: { name: true } } },
                },
                approvals: {
                  orderBy: { approvedAt: 'asc' },
                  include: { approver: { select: { name: true } } },
                },
              },
            },
          },
        },
        guarantor: true,
        endorsements: {
          include: { director: { select: { displayName: true, title: true } } },
        },
        simulations: { orderBy: { createdAt: 'desc' } }
      }
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json(project);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch project' }, { status: 500 });
  }
}
