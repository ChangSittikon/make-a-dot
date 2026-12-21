import { EcosystemTool, EcosystemToolTier } from './types';
import { HIGHLIGHT_TOOLS } from './highlight-tools';
import { UNIVERSAL_CORE_TOOLS } from './universal-core-tools';
import { CONSTRUCTION_TOOLS } from './construction-tools';
import { OTHER_INDUSTRIES_TOOLS } from './other-industries-tools';

/**
 * ทะเบียนกลาง Core v1 — จุดเดียวที่หน้าจอ /ecosystem ใช้จัดกลุ่มเครื่องมือ
 * แก้ `tier` หรือ `sortOrder` ของเครื่องมือตัวใดในไฟล์ทะเบียนย่อย
 * แล้วหน้าจอจะย้ายกลุ่ม/สลับลำดับตามให้เอง ไม่ต้องรื้อโครง UI
 */
export const ALL_REGISTERED_TOOLS: EcosystemTool[] = [
  ...HIGHLIGHT_TOOLS,
  ...UNIVERSAL_CORE_TOOLS,
  ...CONSTRUCTION_TOOLS,
  ...Object.values(OTHER_INDUSTRIES_TOOLS).flat(),
];

const sortByOrder = (a: EcosystemTool, b: EcosystemTool) =>
  (a.sortOrder ?? 99) - (b.sortOrder ?? 99);

const byTier = (tier: EcosystemToolTier): EcosystemTool[] =>
  ALL_REGISTERED_TOOLS.filter((tool) => tool.tier === tier).sort(sortByOrder);

/** ชาวบ้าน1 — สายซิมเปิล ใช้ได้เลย (4 ตัว) */
export const SIMPLE_ZONE_TOOLS = byTier('SIMPLE');

/** ชาวบ้าน2 — กลุ่มคุมเงิน-สัญญา (5 ตัว) */
export const MONEY_CONTRACT_TOOLS = byTier('MONEY_CONTRACT');

/** ชาวบ้าน2 — หมวดเพิ่มเติมที่พับไว้ (2 ตัว) */
export const EXTRA_ZONE_TOOLS = byTier('EXTRA');

/** 01 ก่อสร้าง — เรียงตามทางปิดดีล (9 ตัว) */
export const CONSTRUCTION_DEEP_TOOLS = CONSTRUCTION_TOOLS.slice().sort(sortByOrder);

/** 02–12 — ตัวอย่างเครื่องมือแกนสายละ 1 ตัว */
export const getIndustrySampleTools = (industryKey: string): EcosystemTool[] =>
  (OTHER_INDUSTRIES_TOOLS[industryKey] || []).filter((tool) => tool.tier === 'SAMPLE');
