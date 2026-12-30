export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth-session';

const createDefectSchema = z.object({
  title: z.string().min(2).max(200),
  locationNote: z.string().max(160).optional(),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
  photoUrl: z.string().max(400).optional(),
});

const updateDefectSchema = z.object({
  defectId: z.string().min(1),
  status: z.enum(['OPEN', 'FIXED', 'VERIFIED']),
  resolutionNote: z.string().max(400).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getSessionUser();
    if (!actor) {
      return NextResponse.json(
        { success: false, error: 'กรุณาเข้าสู่ระบบก่อนบันทึกจุดต้องแก้ไข' },
        { status: 401 }
      );
    }

    const { id: milestoneId } = await params;
    const body = await request.json();
    const parsed = createDefectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'กรุณากรอกรายละเอียดจุดแก้ไขให้ครบถ้วน' },
        { status: 400 }
      );
    }

    const milestone = await prisma.milestone.findUnique({
      where: { id: milestoneId },
      select: { id: true },
    });
    if (!milestone) {
      return NextResponse.json({ success: false, error: 'ไม่พบงวดงานนี้' }, { status: 404 });
    }

    const defect = await prisma.milestoneDefect.create({
      data: {
        milestoneId,
        reportedById: actor.id,
        title: parsed.data.title.trim(),
        locationNote: parsed.data.locationNote?.trim() || null,
        severity: parsed.data.severity,
        photoUrl: parsed.data.photoUrl?.trim() || null,
        status: 'OPEN',
      },
      include: { reportedBy: { select: { name: true } } },
    });

    return NextResponse.json({ success: true, defect }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/milestones/[id]/defects]', error);
    return NextResponse.json(
      { success: false, error: 'บันทึกจุดต้องแก้ไขไม่สำเร็จ' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getSessionUser();
    if (!actor) {
      return NextResponse.json(
        { success: false, error: 'กรุณาเข้าสู่ระบบก่อนอัปเดตสถานะจุดแก้ไข' },
        { status: 401 }
      );
    }

    const { id: milestoneId } = await params;
    const body = await request.json();
    const parsed = updateDefectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'ข้อมูลสถานะไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const existing = await prisma.milestoneDefect.findFirst({
      where: { id: parsed.data.defectId, milestoneId },
    });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'ไม่พบรายการจุดแก้ไขนี้' }, { status: 404 });
    }

    const defect = await prisma.milestoneDefect.update({
      where: { id: existing.id },
      data: {
        status: parsed.data.status,
        resolutionNote: parsed.data.resolutionNote?.trim() || existing.resolutionNote,
        resolvedById: parsed.data.status === 'OPEN' ? null : actor.id,
        resolvedAt: parsed.data.status === 'OPEN' ? null : new Date(),
      },
      include: { reportedBy: { select: { name: true } } },
    });

    return NextResponse.json({ success: true, defect });
  } catch (error) {
    console.error('[PATCH /api/milestones/[id]/defects]', error);
    return NextResponse.json(
      { success: false, error: 'อัปเดตสถานะไม่สำเร็จ' },
      { status: 500 }
    );
  }
}
