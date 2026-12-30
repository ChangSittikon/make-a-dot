export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth-session';

const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'pdf']);
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const ALLOWED_KINDS = new Set(['PHOTO', 'PDF', 'CASH_WITNESS', 'SLIP', 'TX_HASH']);
const ALLOWED_RAILS = new Set([
  'HYBRID_4_RAIL',
  'BANK_TRANSFER',
  'FIELD_CASH',
  'USDT_SMART_VAULT',
  'DOT_COIN',
]);
const MAX_FILE_BYTES = 8 * 1024 * 1024;

function sanitizeBaseName(name: string): string {
  return name.replace(/[^a-zA-Z0-9ก-๙._-]/g, '_').slice(0, 80);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getSessionUser();
    if (!actor) {
      return NextResponse.json({ success: false, error: 'กรุณาเข้าสู่ระบบก่อนอัปโหลดหลักฐาน' }, { status: 401 });
    }

    const { id: milestoneId } = await params;
    const milestone = await prisma.milestone.findUnique({
      where: { id: milestoneId },
      select: { id: true },
    });

    if (!milestone) {
      return NextResponse.json({ success: false, error: 'ไม่พบงวดงานนี้' }, { status: 404 });
    }

    const formData = await request.formData();
    const rawKind = String(formData.get('kind') || 'PHOTO').toUpperCase();
    const kind = ALLOWED_KINDS.has(rawKind) ? rawKind : 'PHOTO';
    const rawRail = String(formData.get('rail') || 'BANK_TRANSFER').toUpperCase();
    const rail = ALLOWED_RAILS.has(rawRail) ? rawRail : 'BANK_TRANSFER';
    const note = String(formData.get('note') || '').trim().slice(0, 400) || null;
    const witnessOtpCode =
      String(formData.get('witnessOtpCode') || '').trim().slice(0, 24) || null;
    const file = formData.get('file') as File | null;

    if (!file || file.size === 0) {
      if (kind === 'TX_HASH' && note) {
        const evidence = await prisma.milestoneEvidence.create({
          data: {
            milestoneId,
            uploadedById: actor.id,
            kind,
            rail,
            fileName: 'tx-reference.txt',
            fileUrl: '',
            mimeType: 'text/plain',
            sizeBytes: 0,
            note,
            witnessOtpCode,
          },
          include: { uploadedBy: { select: { name: true } } },
        });
        return NextResponse.json({ success: true, evidence }, { status: 201 });
      }
      return NextResponse.json(
        { success: false, error: 'กรุณาเลือกไฟล์รูปภาพหรือ PDF (ไม่เกิน 8 MB)' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { success: false, error: 'ขนาดไฟล์เกิน 8 MB กรุณาย่อไฟล์ก่อนอัปโหลด' },
        { status: 400 }
      );
    }

    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const mime = (file.type || '').toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(ext) || (mime && !ALLOWED_MIME_TYPES.has(mime))) {
      return NextResponse.json(
        { success: false, error: 'รองรับเฉพาะไฟล์รูป JPG, PNG, WebP หรือ PDF เท่านั้น' },
        { status: 400 }
      );
    }

    const safeOriginalName = sanitizeBaseName(file.name);
    const rand = crypto.randomBytes(6).toString('hex');
    const diskName = `${milestoneId}-${Date.now()}-${rand}.${ext}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'evidence');
    await fs.mkdir(uploadDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(uploadDir, diskName), buffer);

    const detectedKind =
      ext === 'pdf' && kind === 'PHOTO' ? 'PDF' : kind;

    const evidence = await prisma.milestoneEvidence.create({
      data: {
        milestoneId,
        uploadedById: actor.id,
        kind: detectedKind,
        rail,
        fileName: safeOriginalName,
        fileUrl: `/uploads/evidence/${diskName}`,
        mimeType: mime || (ext === 'pdf' ? 'application/pdf' : `image/${ext === 'jpg' ? 'jpeg' : ext}`),
        sizeBytes: buffer.length,
        note,
        witnessOtpCode,
      },
      include: { uploadedBy: { select: { name: true } } },
    });

    await prisma.milestone.updateMany({
      where: { id: milestoneId, status: 'LOCKED' },
      data: { status: 'PENDING_REVIEW' },
    });

    return NextResponse.json({ success: true, evidence }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/milestones/[id]/evidence]', error);
    return NextResponse.json(
      { success: false, error: 'อัปโหลดหลักฐานไม่สำเร็จ' },
      { status: 500 }
    );
  }
}
