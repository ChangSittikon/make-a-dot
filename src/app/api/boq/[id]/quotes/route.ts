export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { aggregateByDivision, compareQuoteAgainstBoq } from '@/lib/boq/compare';

const submitQuoteSchema = z.object({
  contractorName: z.string().min(1).max(160),
  quoteRefNo: z.string().max(80).optional(),
  entries: z
    .array(
      z.object({
        divisionCode: z.string().min(1).max(4),
        quotedLabel: z.string().max(200).optional(),
        quotedAmountSatang: z.number().int().min(0),
      })
    )
    .min(1),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = submitQuoteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'ข้อมูลใบเสนอราคาไม่ถูกต้อง', details: parsed.error.format() },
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
      },
    });

    if (!doc) {
      return NextResponse.json({ success: false, error: 'ไม่พบเอกสาร BOQ นี้' }, { status: 404 });
    }

    const divisions = aggregateByDivision(doc.lines, doc.schemaVersion);
    const comparison = compareQuoteAgainstBoq(divisions, parsed.data.entries);

    const saved = await prisma.$transaction(async (tx) => {
      const quote = await tx.contractorQuote.create({
        data: {
          boqDocumentId: doc.id,
          contractorName: parsed.data.contractorName.trim(),
          quoteRefNo: parsed.data.quoteRefNo?.trim() || null,
          totalQuotedSatang: comparison.totalQuotedSatang,
          status: 'COMPARED',
          verdictSummary: JSON.stringify({
            verdictCode: comparison.verdictCode,
            verdictLabel: comparison.verdictLabel,
            verdictDetail: comparison.verdictDetail,
            highCount: comparison.highCount,
            lowCount: comparison.lowCount,
            extraCount: comparison.extraCount,
          }),
          variancePct: comparison.variancePct,
          missingCoreCount: comparison.missingCoreCount,
          lines: {
            create: comparison.rows.map((r) => ({
              divisionCode: r.divisionCode,
              quotedLabel: r.quotedLabel,
              quotedAmountSatang: r.quotedAmountSatang,
              benchmarkAmountSatang: r.benchmarkAmountSatang,
              varianceSatang: r.varianceSatang,
              flag: r.flag,
            })),
          },
        },
        include: {
          lines: { orderBy: { divisionCode: 'asc' } },
        },
      });
      return quote;
    });

    return NextResponse.json({ success: true, quote: saved, comparison }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/boq/[id]/quotes]', error);
    return NextResponse.json({ success: false, error: 'Failed to compare contractor quote' }, { status: 500 });
  }
}

const patchQuoteSchema = z.object({
  quoteId: z.string().min(1),
  status: z.enum(['COMPARED', 'SHORTLISTED', 'AWARDED']),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: boqDocumentId } = await params;
    const body = await request.json();
    const parsed = patchQuoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'สถานะใบเสนอราคาไม่ถูกต้อง' }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const target = await tx.contractorQuote.findFirst({
        where: { id: parsed.data.quoteId, boqDocumentId },
      });
      if (!target) return null;

      if (parsed.data.status === 'AWARDED') {
        await tx.contractorQuote.updateMany({
          where: { boqDocumentId, status: 'AWARDED', id: { not: target.id } },
          data: { status: 'SHORTLISTED' },
        });
      }

      return tx.contractorQuote.update({
        where: { id: target.id },
        data: { status: parsed.data.status },
      });
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: 'ไม่พบใบเสนอราคานี้' }, { status: 404 });
    }

    return NextResponse.json({ success: true, quote: updated });
  } catch (error) {
    console.error('[PATCH /api/boq/[id]/quotes]', error);
    return NextResponse.json({ success: false, error: 'อัปเดตสถานะผู้รับเหมาไม่สำเร็จ' }, { status: 500 });
  }
}
