export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { aggregateByDivision, build7MilestonePlan, extractOwnerScopeItems } from '@/lib/boq/compare';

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

    const ownerScopeItems = extractOwnerScopeItems(doc.rawPayloadJson);
    const ownerIdSet = new Set(ownerScopeItems.map((x) => x.lineId));
    const byDivision = aggregateByDivision(
      doc.lines.map((l) => ({
        lineId: l.lineId,
        divisionCode: l.divisionCode,
        materialTotalSatang: l.materialTotalSatang,
        laborTotalSatang: l.laborTotalSatang,
        lineTotalSatang: l.lineTotalSatang,
        confidence: l.confidence,
        byOwner: ownerIdSet.has(l.lineId),
      })),
      doc.schemaVersion
    );
    const defaultEscrowPlan = build7MilestonePlan(
      byDivision,
      doc.directCostSatang,
      doc.netTotalWithVatSatang,
      'HYBRID_4_RAIL',
      ownerScopeItems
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
        ownerScopeItems,
      },
      byDivision,
      defaultEscrowPlan,
    });
  } catch (error) {
    console.error('[GET /api/boq/[id]]', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch BOQ document' }, { status: 500 });
  }
}
