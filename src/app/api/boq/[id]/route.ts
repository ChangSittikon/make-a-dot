export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { aggregateByDivision, build7MilestonePlan } from '@/lib/boq/compare';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const doc = await prisma.boqDocument.findUnique({
      where: { id },
      include: {
        lines: { orderBy: [{ divisionCode: 'asc' }, { lineId: 'asc' }] },
        quotes: {
          orderBy: { createdAt: 'desc' },
          include: {
            lines: { orderBy: { divisionCode: 'asc' } },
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

    const byDivision = aggregateByDivision(doc.lines);
    const defaultEscrowPlan = build7MilestonePlan(
      byDivision,
      doc.directCostSatang,
      doc.netTotalWithVatSatang,
      'HYBRID_4_RAIL'
    );

    let warnings: string[] = [];
    let coveragePct: number | null = null;
    try {
      const raw = JSON.parse(doc.rawPayloadJson);
      if (Array.isArray(raw?.warnings)) warnings = raw.warnings.map(String);
      if (typeof raw?.coverage?.tpsoCompletePct === 'number') {
        coveragePct = raw.coverage.tpsoCompletePct;
      }
    } catch {
      // keep empty fallback
    }

    const { rawPayloadJson: _omit, ...docHeader } = doc;
    void _omit;

    return NextResponse.json({
      success: true,
      document: {
        ...docHeader,
        warnings,
        coveragePct,
      },
      byDivision,
      defaultEscrowPlan,
    });
  } catch (error) {
    console.error('[GET /api/boq/[id]]', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch BOQ document' }, { status: 500 });
  }
}
