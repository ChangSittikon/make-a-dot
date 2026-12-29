import crypto from 'crypto';
import { prisma } from '../prisma';
import { bf1PricedPayloadSchema, resolveBf1V11DisplayDivision, thbToSatang } from './compare';

export interface UpsertBoqOptions {
  projectId?: string | null;
  problemNodeId?: string | null;
}

export async function upsertBoqDocumentFromJson(rawJsonText: string, opts: UpsertBoqOptions = {}) {
  const cleanText = rawJsonText.replace(/^\uFEFF/, '').trim();
  const parsedRaw = JSON.parse(cleanText);
  const parsed = bf1PricedPayloadSchema.safeParse(parsedRaw);

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.format() };
  }

  const doc = parsed.data;
  const sourceSha256 = crypto
    .createHash('sha256')
    .update(Buffer.from(rawJsonText, 'utf8'))
    .digest('hex')
    .toUpperCase();

  let safeProjectId: string | null = null;
  if (opts.projectId) {
    const p = await prisma.project.findUnique({ where: { id: opts.projectId }, select: { id: true } });
    if (p) safeProjectId = p.id;
  }

  let safeProblemNodeId: string | null = null;
  if (opts.problemNodeId) {
    const n = await prisma.problemNode.findUnique({ where: { id: opts.problemNodeId }, select: { id: true } });
    if (n) safeProblemNodeId = n.id;
  }

  const factorFWithVat = doc.totals.factorFWithVat ?? doc.factorF?.withVat ?? 1;

  const saved = await prisma.$transaction(async (tx) => {
    const header = await tx.boqDocument.upsert({
      where: { sourceSha256 },
      create: {
        sourceSha256,
        projectId: safeProjectId,
        problemNodeId: safeProblemNodeId,
        schemaVersion: doc.schema,
        formId: doc.formId,
        formVersion: doc.formVersion,
        sourceApp: doc.sourceApp,
        projectCode: doc.project.code,
        projectName: doc.project.name,
        tpsoProvinceCode: doc.project.tpsoProvinceCode,
        tpsoProvinceName: doc.project.tpsoProvinceName,
        pricePeriod: doc.project.pricePeriod,
        usableAreaSqm: doc.project.usableAreaSqm,
        laborBasis: doc.pricingSettings?.laborBasis ?? 'w480',
        factorFMode: doc.pricingSettings?.factorFMode ?? 'w481',
        factorFWithVat,
        includeVat: doc.pricingSettings?.includeVat ?? true,
        materialTotalSatang: thbToSatang(doc.totals.materialTotal),
        laborTotalSatang: thbToSatang(doc.totals.laborTotal),
        directCostSatang: thbToSatang(doc.totals.directCost),
        netTotalNoVatSatang: thbToSatang(doc.totals.netTotalNoVat),
        netTotalWithVatSatang: thbToSatang(doc.totals.netTotalWithVat),
        approvalStatus: doc.pricingSettings?.approvalStatus ?? 'preliminary_unverified',
        rawPayloadJson: cleanText,
      },
      update: {
        ...(safeProjectId ? { projectId: safeProjectId } : {}),
        ...(safeProblemNodeId ? { problemNodeId: safeProblemNodeId } : {}),
        projectName: doc.project.name,
        tpsoProvinceName: doc.project.tpsoProvinceName,
        pricePeriod: doc.project.pricePeriod,
        usableAreaSqm: doc.project.usableAreaSqm,
        materialTotalSatang: thbToSatang(doc.totals.materialTotal),
        laborTotalSatang: thbToSatang(doc.totals.laborTotal),
        directCostSatang: thbToSatang(doc.totals.directCost),
        netTotalNoVatSatang: thbToSatang(doc.totals.netTotalNoVat),
        netTotalWithVatSatang: thbToSatang(doc.totals.netTotalWithVat),
        factorFWithVat,
        rawPayloadJson: cleanText,
      },
    });

    for (const row of doc.rows) {
      const normalizedDiv = resolveBf1V11DisplayDivision(
        row.lineId,
        row.displayDivision ?? row.divisionCode,
        doc.schema
      );
      const rowNote = row.note ?? (row.byOwner ? 'โดยเจ้าของ' : row.includedByContractor ? 'รวมแล้วโดยผู้รับจ้าง' : row.isPctResidual ? 'คงอัตรา % ค่าดำเนินการ' : null);
      await tx.boqLineItem.upsert({
        where: {
          documentId_lineId: {
            documentId: header.id,
            lineId: row.lineId,
          },
        },
        create: {
          documentId: header.id,
          lineId: row.lineId,
          divisionCode: normalizedDiv,
          nameTh: row.nameTh,
          specTh: row.specTh,
          unit: row.unit,
          netQty: row.netQty,
          wastePct: row.wastePct,
          qtyWithWaste: row.qtyWithWaste,
          materialUnitSatang: thbToSatang(row.materialUnitCost),
          laborUnitSatang: thbToSatang(row.laborUnitCost),
          materialTotalSatang: thbToSatang(row.materialTotal),
          laborTotalSatang: thbToSatang(row.laborTotal),
          lineTotalSatang: thbToSatang(row.lineTotal),
          confidence: row.confidence,
          materialSource: row.materialSource,
          laborBasis: row.laborBasis,
          isProjectX: row.lineId.startsWith('X-'),
          note: rowNote,
        },
        update: {
          divisionCode: normalizedDiv,
          nameTh: row.nameTh,
          specTh: row.specTh,
          unit: row.unit,
          netQty: row.netQty,
          wastePct: row.wastePct,
          qtyWithWaste: row.qtyWithWaste,
          materialUnitSatang: thbToSatang(row.materialUnitCost),
          laborUnitSatang: thbToSatang(row.laborUnitCost),
          materialTotalSatang: thbToSatang(row.materialTotal),
          laborTotalSatang: thbToSatang(row.laborTotal),
          lineTotalSatang: thbToSatang(row.lineTotal),
          confidence: row.confidence,
          materialSource: row.materialSource,
          laborBasis: row.laborBasis,
          isProjectX: row.lineId.startsWith('X-'),
          note: rowNote,
        },
      });
    }

    return header;
  });

  const lineCount = await prisma.boqLineItem.count({ where: { documentId: saved.id } });
  return { ok: true as const, document: saved, lineCount, sourceSha256 };
}
