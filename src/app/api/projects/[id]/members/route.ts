export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

const joinRequestSchema = z.object({
  role: z.enum(['MEMBER', 'CONTRACTOR', 'INVESTOR']).default('MEMBER'),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'กรุณาเข้าสู่ระบบก่อนส่งคำขอเข้าร่วมทีม' },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'ไม่พบบัญชีผู้ใช้ กรุณาเข้าสู่ระบบใหม่' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const project = await prisma.project.findUnique({
      where: { id },
      select: { id: true, ownerId: true },
    });

    if (!project) {
      return NextResponse.json(
        { error: 'ไม่พบโปรเจกต์ที่ต้องการ' },
        { status: 404 }
      );
    }

    if (project.ownerId === user.id) {
      return NextResponse.json(
        { error: 'คุณเป็นเจ้าของโปรเจกต์นี้อยู่แล้ว' },
        { status: 409 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const parsed = joinRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'บทบาทที่เลือกไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const existing = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId: id,
          userId: user.id,
        },
      },
      select: { id: true, status: true },
    });

    if (existing) {
      return NextResponse.json(
        {
          error:
            existing.status === 'ACCEPTED'
              ? 'คุณเป็นสมาชิกของทีมนี้อยู่แล้ว'
              : 'คุณส่งคำขอเข้าร่วมทีมนี้ไว้แล้ว',
          status: existing.status,
        },
        { status: 409 }
      );
    }

    const member = await prisma.projectMember.create({
      data: {
        projectId: id,
        userId: user.id,
        role: parsed.data.role,
        revSharePercentage: 0,
        status: 'INVITED',
      },
    });

    return NextResponse.json({ success: true, member }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/projects/[id]/members] Failed:', error);
    return NextResponse.json(
      { error: 'ส่งคำขอเข้าร่วมทีมไม่สำเร็จ กรุณาลองใหม่' },
      { status: 500 }
    );
  }
}
