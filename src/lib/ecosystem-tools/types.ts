export interface SubD1Node {
  code: string;
  title: string;
  description: string;
  note?: string;
}

export interface D1State {
  code: string;
  label: string;
  role: string;
  subNodes: SubD1Node[];
}

export interface HumanStateContext {
  activeD1: string;
  activeSubD1: string;
  isStressAlert: boolean;
}

/**
 * ชั้นการแสดงผลของเครื่องมือ (Core v1 — ตามตารางล็อก ecosystem-tool-lock-v1)
 * SIMPLE        = ชาวบ้าน1 ใช้ได้เลย จบในหน้าจอเดียว
 * MONEY_CONTRACT= ชาวบ้าน2 กลุ่มคุมเงิน-สัญญา
 * PROJECT_GATE  = ชาวบ้าน2 กลุ่มประตูโปรเจกต์ (เครื่องมือที่ถูกยุบเข้าโมดูล)
 * EXTRA         = หมวดเพิ่มเติมที่พับไว้
 * INDUSTRY_DEEP = สายลึก 01 ก่อสร้าง
 * SAMPLE        = ตัวอย่างสาย 02-12 (ป้าย "ตัวอย่าง • รอ Director รับรอง")
 * HIDDEN        = ทำงานเบื้องหลัง ไม่ขึ้นการ์ดให้ผู้ใช้กด
 */
export type EcosystemToolTier =
  | 'SIMPLE'
  | 'MONEY_CONTRACT'
  | 'PROJECT_GATE'
  | 'EXTRA'
  | 'INDUSTRY_DEEP'
  | 'SAMPLE'
  | 'HIDDEN';

export type EcosystemFlowTarget = 'BOARD' | 'CAPITAL' | 'WALLET';

export interface EcosystemTool {
  id: string;
  code: string;
  title: string;
  name?: string;
  category: 'HIGHLIGHT' | 'UNIVERSAL' | 'CONSTRUCTION' | 'INDUSTRY';
  categoryLabel: string;
  iconName: string;
  description: string;
  tags: string[];
  status: string;
  version: string;
  verifiedBy: string;
  adaptationD1: Record<string, string>;
  stressAdvice: string;
  actionChecklist: string[];
  monetization6Axis?: string;
  calculatorType?: string;
  isPlugin?: boolean;
  revenueShareLabel?: string;
  tier?: EcosystemToolTier;
  sortOrder?: number;
  flowTarget?: EcosystemFlowTarget;
}
