import {
  BF1_DIVISIONS,
  DIVISION_NAME_MAP,
  type DivisionBenchmark,
  type EscrowPlanPreview,
  type EscrowRailKey,
  type MilestonePlanItem,
  type OwnerScopeItem,
  type QuoteComparisonRow,
  type QuoteComparisonSummary,
  type QuoteLineFlag,
  type QuoteVerdictCode,
} from './types';

export { bf1PricedPayloadSchema, bf1RowInputSchema, thbToSatang, type ValidatedBf1Priced } from './schema';

const LEGACY_TO_V11_DIVISION: Record<string, string> = {
  '01': '01',
  '02': '01',
  '03': '02',
  '04': '03',
  '05': '03',
  '06': '04',
  '07': '05',
  '08': '06',
  '09': '07',
  '10': '08',
  '11': '09',
  '12': '11',
  '13': '10',
};

export function resolveBf1V11DisplayDivision(
  lineId: string | undefined,
  divisionCode: string,
  schemaVersion?: string | null
): string {
  const id = String(lineId || '').trim();
  const code = String(divisionCode || '').trim().padStart(2, '0');
  if (schemaVersion === 'bf1-priced/v1.1') {
    return code;
  }
  if (id === 'X-02.06.010' || id === 'X-11.06.010') return '10';
  if (id === '05.02.010' || id === '05.02.020') return '04';
  if (
    id === '07.02.010' ||
    id === '07.02.015' ||
    id === 'X-07.02.020' ||
    id === 'X-04.03.010' ||
    id === '12.03.010'
  ) {
    return '11';
  }
  if (/^12\.10\./.test(id)) return '12';
  if (id) {
    const legacyFromId = id.replace(/^X-/, '').slice(0, 2);
    if (LEGACY_TO_V11_DIVISION[legacyFromId]) {
      return LEGACY_TO_V11_DIVISION[legacyFromId];
    }
  }
  return LEGACY_TO_V11_DIVISION[code] || code;
}

export function extractOwnerScopeItems(rawPayloadJson?: string | null): OwnerScopeItem[] {
  if (!rawPayloadJson) return [];
  try {
    const raw = JSON.parse(rawPayloadJson);
    if (Array.isArray(raw?.constructionManagement?.ownerItems)) {
      return raw.constructionManagement.ownerItems.map((x: Record<string, unknown>) => ({
        lineId: String(x.lineId || ''),
        nameTh: String(x.nameTh || ''),
        netQty: Number(x.netQty) || 0,
        unit: String(x.unit || ''),
      }));
    }
    if (Array.isArray(raw?.rows)) {
      return raw.rows
        .filter((r: Record<string, unknown>) => Boolean(r?.byOwner))
        .map((r: Record<string, unknown>) => ({
          lineId: String(r.lineId || ''),
          nameTh: String(r.nameTh || ''),
          netQty: Number(r.netQty) || 0,
          unit: String(r.unit || ''),
        }));
    }
  } catch {
    // ignore malformed json
  }
  return [];
}

export interface LineForAggregation {
  lineId?: string;
  divisionCode: string;
  materialTotalSatang: number;
  laborTotalSatang: number;
  lineTotalSatang: number;
  confidence: string;
  byOwner?: boolean;
}

export function aggregateByDivision(
  lines: LineForAggregation[],
  schemaVersion?: string | null
): DivisionBenchmark[] {
  const buckets = new Map<string, DivisionBenchmark>();
  for (const div of BF1_DIVISIONS) {
    buckets.set(div.code, {
      divisionCode: div.code,
      nameTh: div.nameTh,
      lineCount: 0,
      materialTotalSatang: 0,
      laborTotalSatang: 0,
      benchmarkSatang: 0,
      estimateLineCount: 0,
      missingLineCount: 0,
      byOwnerCount: 0,
    });
  }

  for (const line of lines) {
    const code = resolveBf1V11DisplayDivision(line.lineId, line.divisionCode, schemaVersion);
    let b = buckets.get(code);
    if (!b) {
      b = {
        divisionCode: code,
        nameTh: DIVISION_NAME_MAP[code] || `หมวด ${code}`,
        lineCount: 0,
        materialTotalSatang: 0,
        laborTotalSatang: 0,
        benchmarkSatang: 0,
        estimateLineCount: 0,
        missingLineCount: 0,
        byOwnerCount: 0,
      };
      buckets.set(code, b);
    }
    b.lineCount += 1;
    b.materialTotalSatang += line.materialTotalSatang;
    b.laborTotalSatang += line.laborTotalSatang;
    b.benchmarkSatang += line.lineTotalSatang;
    if (line.byOwner) b.byOwnerCount = (b.byOwnerCount ?? 0) + 1;
    if (line.confidence === 'estimate') b.estimateLineCount += 1;
    if (line.confidence === 'missing') b.missingLineCount += 1;
  }

  return Array.from(buckets.values()).sort((a, b) => a.divisionCode.localeCompare(b.divisionCode));
}

export interface QuoteEntryInput {
  divisionCode: string;
  quotedLabel?: string;
  quotedAmountSatang: number;
}

export function compareQuoteAgainstBoq(
  divisions: DivisionBenchmark[],
  entries: QuoteEntryInput[]
): QuoteComparisonSummary {
  const entryMap = new Map<string, { label: string; amount: number }>();
  for (const e of entries) {
    const code = e.divisionCode.padStart(2, '0');
    const prev = entryMap.get(code);
    const amount = Math.max(0, Math.round(e.quotedAmountSatang));
    entryMap.set(code, {
      label: e.quotedLabel?.trim() || prev?.label || DIVISION_NAME_MAP[code] || `หมวด ${code}`,
      amount: (prev?.amount ?? 0) + amount,
    });
  }

  const allCodes = new Set<string>([
    ...divisions.map((d) => d.divisionCode),
    ...entryMap.keys(),
  ]);
  const divMap = new Map(divisions.map((d) => [d.divisionCode, d]));

  const rows: QuoteComparisonRow[] = [];
  let totalBenchmarkSatang = 0;
  let totalQuotedSatang = 0;
  let missingCoreCount = 0;
  let highCount = 0;
  let lowCount = 0;
  let extraCount = 0;

  for (const code of Array.from(allCodes).sort()) {
    const bench = divMap.get(code);
    const benchmarkAmountSatang = bench?.benchmarkSatang ?? 0;
    const quotedEntry = entryMap.get(code);
    const quotedAmountSatang = quotedEntry?.amount ?? 0;
    const varianceSatang = quotedAmountSatang - benchmarkAmountSatang;
    const variancePct =
      benchmarkAmountSatang > 0
        ? Math.round((varianceSatang / benchmarkAmountSatang) * 10000) / 100
        : quotedAmountSatang > 0
        ? 100
        : 0;

    let flag: QuoteLineFlag = 'OK';
    if (benchmarkAmountSatang > 0 && quotedAmountSatang === 0) {
      flag = 'MISSING';
      missingCoreCount += 1;
    } else if (benchmarkAmountSatang === 0 && quotedAmountSatang > 0) {
      flag = 'EXTRA';
      extraCount += 1;
    } else if (benchmarkAmountSatang > 0 && variancePct > 10) {
      flag = 'HIGH';
      highCount += 1;
    } else if (benchmarkAmountSatang > 0 && variancePct < -15) {
      flag = 'LOW';
      lowCount += 1;
    }

    totalBenchmarkSatang += benchmarkAmountSatang;
    totalQuotedSatang += quotedAmountSatang;

    if (benchmarkAmountSatang > 0 || quotedAmountSatang > 0) {
      rows.push({
        divisionCode: code,
        quotedLabel: quotedEntry?.label || bench?.nameTh || `หมวด ${code}`,
        quotedAmountSatang,
        benchmarkAmountSatang,
        varianceSatang,
        variancePct,
        flag,
      });
    }
  }

  const varianceSatang = totalQuotedSatang - totalBenchmarkSatang;
  const variancePct =
    totalBenchmarkSatang > 0
      ? Math.round((varianceSatang / totalBenchmarkSatang) * 10000) / 100
      : 0;

  let verdictCode: QuoteVerdictCode = 'FAIR';
  let verdictLabel = 'ราคาสมเหตุสมผล';
  let verdictDetail = 'ยอดรวมและรายหมวดอยู่ในกรอบเกณฑ์ BF-1 (-15% ถึง +10%)';

  if (missingCoreCount > 0) {
    verdictCode = 'INCOMPLETE';
    verdictLabel = `ขาดรายการหลัก ${missingCoreCount} หมวด`;
    verdictDetail = 'ใบเสนอราคาตกหล่นหมวดงานหลัก เสี่ยงโดนเก็บเพิ่มหน้างานภายหลัง';
  } else if (variancePct > 10 || highCount >= 3) {
    verdictCode = 'OVERPRICED';
    verdictLabel = 'แพงกว่าเกณฑ์ BF-1';
    verdictDetail = `สูงกว่าต้นทุนตรง BF-1 ${variancePct.toFixed(1)}% ควรต่อรองหมวดที่ติดป้ายสูง`;
  } else if (variancePct < -15 || lowCount >= 3) {
    verdictCode = 'SUSPICIOUSLY_LOW';
    verdictLabel = 'ถูกผิดปกติ เสี่ยงลดสเปก';
    verdictDetail = `ต่ำกว่าต้นทุนตรง BF-1 ${Math.abs(variancePct).toFixed(1)}% ควรตรวจสเปกและเกรดวัสดุก่อนเซ็น`;
  }

  return {
    totalBenchmarkSatang,
    totalQuotedSatang,
    varianceSatang,
    variancePct,
    missingCoreCount,
    highCount,
    lowCount,
    extraCount,
    verdictCode,
    verdictLabel,
    verdictDetail,
    rows,
  };
}

const MILESTONE_GROUPS: Array<{ order: number; title: string; divisions: string[]; railHint: string }> = [
  { order: 1, title: 'งวด 1: งานโครงสร้างและงานดิน', divisions: ['01'], railHint: 'โอนธนาคารตรงคู่ค้า (Layer 1 + หัก ณ ที่จ่าย 50 ทวิ)' },
  { order: 2, title: 'งวด 2: งานโครงหลังคาและวัสดุมุง', divisions: ['02'], railHint: 'โอนธนาคารตรงโรงเหล็ก/ช่างมุง' },
  { order: 3, title: 'งวด 3: งานก่อฉาบผนัง', divisions: ['03'], railHint: 'โอนธนาคาร / เงินสดหน้างานตามเพดาน' },
  { order: 4, title: 'งวด 4: งานกระเบื้อง วัสดุตกแต่งผิว และฝ้าเพดาน', divisions: ['04', '05'], railHint: 'โอนธนาคาร / เงินสดมีพยานพื้นที่ (<= 50,000 บ.)' },
  { order: 5, title: 'งวด 5: งานประตู หน้าต่าง และอลูมิเนียม', divisions: ['06'], railHint: 'โอนธนาคาร / USDT (กัน FX 2%)' },
  { order: 6, title: 'งวด 6: งานระบบไฟฟ้า และประปา-สุขาภิบาล MEP', divisions: ['08', '09'], railHint: 'โอนธนาคาร / ตรวจรับคู่กุญแจ 2 ใน 3' },
  { order: 7, title: 'งวด 7: งานทาสี สระว่ายน้ำ ตกแต่งเบ็ดเตล็ด และส่งมอบ', divisions: ['07', '10', '11'], railHint: 'โอนธนาคาร / Dot Coin ได้เฉพาะส่วนกำไร <= 20%' },
];

export function build7MilestonePlan(
  divisions: DivisionBenchmark[],
  directCostSatang: number,
  netTotalWithVatSatang: number,
  paymentMethod: EscrowRailKey = 'HYBRID_4_RAIL',
  ownerScopeItems: OwnerScopeItem[] = []
): EscrowPlanPreview {
  const divMap = new Map(divisions.map((d) => [d.divisionCode, d.benchmarkSatang]));
  const totalWithVatSatang = Math.max(directCostSatang, netTotalWithVatSatang);
  const layer2SpreadSatang = Math.max(0, totalWithVatSatang - directCostSatang);
  const managementAllocatedSatang = divMap.get('12') ?? 0;

  // Compute construction weights from BF-1 v1.1 Display Divisions 01..11;
  // Division 12 (Construction Management) is automatically allocated pro-rata across Milestones 1..7.
  const rawGroups = MILESTONE_GROUPS.map((g) => ({
    ...g,
    rawDirectSatang: g.divisions.reduce((sum, code) => sum + (divMap.get(code) ?? 0), 0),
  }));
  const rawSum = rawGroups.reduce((sum, g) => sum + g.rawDirectSatang, 0);

  let allocated = 0;
  const milestones: MilestonePlanItem[] = rawGroups.map((g, idx) => {
    const isLast = idx === rawGroups.length - 1;
    let amountSatang = 0;
    if (rawSum > 0) {
      amountSatang = isLast
        ? Math.max(0, directCostSatang - allocated)
        : Math.round((directCostSatang * g.rawDirectSatang) / rawSum);
    } else if (directCostSatang > 0) {
      amountSatang = isLast
        ? Math.max(0, directCostSatang - allocated)
        : Math.round(directCostSatang / rawGroups.length);
    }
    allocated += amountSatang;
    const sharePct = directCostSatang > 0 ? Math.round((amountSatang / directCostSatang) * 10000) / 100 : 0;

    let capWarning: string | null = null;
    if (paymentMethod === 'FIELD_CASH' && amountSatang > 5000000) {
      capWarning = 'เกินเพดานเงินสด 50,000 บ./งวด — ต้องแบ่งเป็นเงินโอนธนาคารส่วนที่เกิน';
    } else if (paymentMethod === 'DOT_COIN' && amountSatang > 0) {
      capWarning = 'งวด Layer 1 ห้ามจ่ายค่าแรง/ภาษีด้วย Dot Coin';
    }

    return {
      order: g.order,
      title: g.title,
      divisions: managementAllocatedSatang > 0 ? [...g.divisions, '12'] : g.divisions,
      amountSatang,
      sharePct,
      railHint: g.railHint,
      capWarning,
    };
  });

  return {
    paymentMethod,
    layer1DirectSatang: directCostSatang,
    layer2SpreadSatang,
    totalWithVatSatang,
    managementAllocatedSatang,
    ownerScopeItems,
    ubsShareSatang: Math.round(layer2SpreadSatang * 0.1),
    directorGovSatang: Math.round(layer2SpreadSatang * 0.03),
    juryPoolSatang: Math.round(layer2SpreadSatang * 0.02),
    fxBufferSatang: paymentMethod === 'USDT_SMART_VAULT' ? Math.round(totalWithVatSatang * 0.02) : 0,
    maxDotCoinSatang: Math.round(layer2SpreadSatang * 0.2),
    milestones,
  };
}
