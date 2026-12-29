export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { aggregateByDivision } from '@/lib/boq/compare';
import { upsertBoqDocumentFromJson } from '@/lib/boq/persist';

export async function GET() {
  try {
    const docs = await prisma.boqDocument.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: {
          select: { lines: true, quotes: true },
        },
        project: {
          select: { id: true, title: true, status: true },
        },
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

    const items = docs.map((d) => ({
      id: d.id,
      projectId: d.projectId,
      project: d.project,
      problemNodeId: d.problemNodeId,
      schemaVersion: d.schemaVersion,
      formId: d.formId,
      formVersion: d.formVersion,
      sourceApp: d.sourceApp,
      projectCode: d.projectCode,
      projectName: d.projectName,
      tpsoProvinceCode: d.tpsoProvinceCode,
      tpsoProvinceName: d.tpsoProvinceName,
      pricePeriod: d.pricePeriod,
      usableAreaSqm: d.usableAreaSqm,
      laborBasis: d.laborBasis,
      factorFMode: d.factorFMode,
      factorFWithVat: d.factorFWithVat,
      includeVat: d.includeVat,
      materialTotalSatang: d.materialTotalSatang,
      laborTotalSatang: d.laborTotalSatang,
      directCostSatang: d.directCostSatang,
      netTotalNoVatSatang: d.netTotalNoVatSatang,
      netTotalWithVatSatang: d.netTotalWithVatSatang,
      sourceSha256: d.sourceSha256,
      approvalStatus: d.approvalStatus,
      lineCount: d._count.lines,
      quoteCount: d._count.quotes,
      byDivision: aggregateByDivision(d.lines, d.schemaVersion),
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    }));

    return NextResponse.json({ success: true, documents: items });
  } catch (error) {
    console.error('[GET /api/boq/import]', error);
    return NextResponse.json({ success: false, error: 'Failed to list BOQ documents' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawJsonText =
      typeof body?.rawJson === 'string'
        ? body.rawJson
        : body?.payload
        ? JSON.stringify(body.payload)
        : null;

    if (!rawJsonText) {
      return NextResponse.json(
        { success: false, error: 'กรุณาส่ง rawJson หรือ payload รูปแบบ bf1-priced/v1.1 หรือ v1.0' },
        { status: 400 }
      );
    }

    const res = await upsertBoqDocumentFromJson(rawJsonText, {
      projectId: typeof body?.projectId === 'string' ? body.projectId : null,
      problemNodeId: typeof body?.problemNodeId === 'string' ? body.problemNodeId : null,
    });

    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: 'รูปแบบไฟล์ไม่ตรงมาตรฐาน bf1-priced/v1.1 หรือ v1.0', details: res.error },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        document: res.document,
        lineCount: res.lineCount,
        sourceSha256: res.sourceSha256,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, error: 'ไฟล์ JSON ไม่ถูกต้อง ไม่สามารถอ่านข้อมูลได้' },
        { status: 400 }
      );
    }
    console.error('[POST /api/boq/import]', error);
    return NextResponse.json({ success: false, error: 'Failed to import BOQ document' }, { status: 500 });
  }
}
