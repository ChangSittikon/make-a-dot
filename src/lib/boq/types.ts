export type EscrowRailKey =
  | 'HYBRID_4_RAIL'
  | 'BANK_TRANSFER'
  | 'FIELD_CASH'
  | 'USDT_SMART_VAULT'
  | 'DOT_COIN';

export type BoqConfidence = 'verified' | 'reference' | 'estimate' | 'missing';
export type QuoteLineFlag = 'OK' | 'HIGH' | 'LOW' | 'MISSING' | 'EXTRA';
export type QuoteVerdictCode = 'FAIR' | 'OVERPRICED' | 'SUSPICIOUSLY_LOW' | 'INCOMPLETE';

export interface Bf1DivisionMeta {
  code: string;
  nameTh: string;
  shortTh: string;
}

export const BF1_DIVISIONS: readonly Bf1DivisionMeta[] = [
  { code: '01', nameTh: 'งานเตรียมการ ดินขุด และเสาเข็ม', shortTh: 'เตรียมการ/เข็ม' },
  { code: '02', nameTh: 'งานโครงสร้างคอนกรีตเสริมเหล็ก', shortTh: 'โครงสร้าง ค.ส.ล.' },
  { code: '03', nameTh: 'งานก่ออิฐและฉาบปูน', shortTh: 'ก่ออิฐ/ฉาบ' },
  { code: '04', nameTh: 'งานพื้นและโครงสร้างรองรับ', shortTh: 'พื้น' },
  { code: '05', nameTh: 'งานโครงหลังคาและวัสดุมุง', shortTh: 'หลังคา' },
  { code: '06', nameTh: 'งานกระเบื้องและผิวตกแต่ง', shortTh: 'กระเบื้อง' },
  { code: '07', nameTh: 'งานฝ้าเพดานและกันซึม', shortTh: 'ฝ้า/กันซึม' },
  { code: '08', nameTh: 'งานประตู หน้าต่าง และกระจกอลูมิเนียม', shortTh: 'ประตู/หน้าต่าง' },
  { code: '09', nameTh: 'งานทาสีและเคลือบผิว', shortTh: 'ทาสี' },
  { code: '10', nameTh: 'งานระบบไฟฟ้าและสื่อสาร', shortTh: 'ไฟฟ้า' },
  { code: '11', nameTh: 'งานระบบสุขาภิบาลและประปา', shortTh: 'สุขาภิบาล' },
  { code: '12', nameTh: 'งานภูมิสถาปัตย์และงานเฉพาะโครงการ', shortTh: 'ภูมิสถาปัตย์/พิเศษ' },
] as const;

export const DIVISION_NAME_MAP: Record<string, string> = Object.fromEntries(
  BF1_DIVISIONS.map((d) => [d.code, d.nameTh])
);

export interface RailPolicySpec {
  id: EscrowRailKey;
  code: string;
  label: string;
  shortCap: string;
  note: string;
  reserveRatioPct: number;
  maxPerMilestoneThb: number | null;
  fxBufferPct: number;
  layer2OnlyMaxPct: number | null;
}

export const RAIL_POLICIES: readonly RailPolicySpec[] = [
  {
    id: 'HYBRID_4_RAIL',
    code: '01',
    label: 'ผสมผสาน 4 ช่องทาง',
    shortCap: 'Layer 1 โอน/เครดิตวัสดุ + Layer 2 ตามเพดาน',
    note: 'แยกต้นทุนหน้างานกับกำไรสุทธิภายใต้กุญแจ 2 ใน 3',
    reserveRatioPct: 100,
    maxPerMilestoneThb: null,
    fxBufferPct: 0,
    layer2OnlyMaxPct: null,
  },
  {
    id: 'BANK_TRANSFER',
    code: '02',
    label: 'เงินโอนธนาคาร',
    shortCap: 'ไม่จำกัดเพดาน + หัก ณ ที่จ่าย 50 ทวิ',
    note: 'เหมาะสำหรับงวดโครงสร้างและซื้อวัสดุตรงคู่ค้า',
    reserveRatioPct: 100,
    maxPerMilestoneThb: null,
    fxBufferPct: 0,
    layer2OnlyMaxPct: null,
  },
  {
    id: 'FIELD_CASH',
    code: '03',
    label: 'เงินสดมีพยานพื้นที่',
    shortCap: 'เพดาน <= 20,000 บ./งาน หรือ <= 50,000 บ./งวด',
    note: 'ค้ำค่าธรรมเนียมล่วงหน้า 15%–20% พร้อม OTP และรูปถ่าย 2 ฝ่าย',
    reserveRatioPct: 20,
    maxPerMilestoneThb: 50000,
    fxBufferPct: 0,
    layer2OnlyMaxPct: null,
  },
  {
    id: 'USDT_SMART_VAULT',
    code: '04',
    label: 'USDT Smart Vault',
    shortCap: 'เพดาน <= 3,000 USDT/งาน หรือ <= 15,000 USDT/โครงการ',
    note: 'กุญแจ 2 ใน 3 + กัน FX Buffer 2% (โหมดสาธิตระหว่างรอ KYC/Legal)',
    reserveRatioPct: 102,
    maxPerMilestoneThb: null,
    fxBufferPct: 2,
    layer2OnlyMaxPct: null,
  },
  {
    id: 'DOT_COIN',
    code: '05',
    label: 'Dot Coin',
    shortCap: 'เฉพาะ Layer 2 <= 20% ของดีล (ห้ามจ่ายค่าแรง/ภาษี)',
    note: 'แต้มแลกเปลี่ยนข้าม 12+1 อุตสาหกรรมในระบบปิด',
    reserveRatioPct: 20,
    maxPerMilestoneThb: null,
    fxBufferPct: 0,
    layer2OnlyMaxPct: 20,
  },
] as const;

export interface DivisionBenchmark {
  divisionCode: string;
  nameTh: string;
  lineCount: number;
  materialTotalSatang: number;
  laborTotalSatang: number;
  benchmarkSatang: number;
  estimateLineCount: number;
  missingLineCount: number;
}

export interface QuoteComparisonRow {
  divisionCode: string;
  quotedLabel: string;
  quotedAmountSatang: number;
  benchmarkAmountSatang: number;
  varianceSatang: number;
  variancePct: number;
  flag: QuoteLineFlag;
}

export interface QuoteComparisonSummary {
  totalBenchmarkSatang: number;
  totalQuotedSatang: number;
  varianceSatang: number;
  variancePct: number;
  missingCoreCount: number;
  highCount: number;
  lowCount: number;
  extraCount: number;
  verdictCode: QuoteVerdictCode;
  verdictLabel: string;
  verdictDetail: string;
  rows: QuoteComparisonRow[];
}

export interface MilestonePlanItem {
  order: number;
  title: string;
  divisions: string[];
  amountSatang: number;
  sharePct: number;
  railHint: string;
  capWarning: string | null;
}

export interface EscrowPlanPreview {
  paymentMethod: EscrowRailKey;
  layer1DirectSatang: number;
  layer2SpreadSatang: number;
  totalWithVatSatang: number;
  ubsShareSatang: number;
  directorGovSatang: number;
  juryPoolSatang: number;
  fxBufferSatang: number;
  maxDotCoinSatang: number;
  milestones: MilestonePlanItem[];
}
