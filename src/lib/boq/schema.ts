import { z } from 'zod';

export const thbToSatang = (thb: number | null | undefined): number => {
  const n = Number(thb);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * 100);
};

export const bf1RowInputSchema = z.object({
  lineId: z.string().min(1),
  divisionCode: z.string().min(1).max(4),
  displayDivision: z.string().min(1).max(4).optional(),
  legacyDivisionCode: z.string().min(1).max(4).optional(),
  nameTh: z.string().min(1),
  specTh: z.string().default('-'),
  unit: z.string().min(1),
  displayUnit: z.string().min(1).optional(),
  byOwner: z.boolean().optional().default(false),
  includedByContractor: z.boolean().optional().default(false),
  isCustomProjectItem: z.boolean().optional(),
  isPctResidual: z.boolean().optional(),
  section: z.string().optional(),
  managementSeq: z.number().int().optional(),
  netQty: z.number().finite().min(0),
  wastePct: z.number().finite().min(0).default(0),
  qtyWithWaste: z.number().finite().min(0),
  materialUnitCost: z.number().finite().min(0),
  laborUnitCost: z.number().finite().min(0),
  materialTotal: z.number().finite().min(0),
  laborTotal: z.number().finite().min(0),
  lineTotal: z.number().finite().min(0),
  confidence: z.enum(['verified', 'reference', 'estimate', 'missing']).default('estimate'),
  materialSource: z.string().default('ไม่ระบุแหล่งที่มา'),
  laborBasis: z.string().default('w480'),
  note: z.string().optional().nullable(),
});

export const bf1PricedPayloadSchema = z.object({
  schema: z.enum(['bf1-priced/v1.0', 'bf1-priced/v1.1']),
  kind: z.literal('priced').optional(),
  formId: z.literal('BF-1'),
  formVersion: z.string().min(1).default('1.1'),
  priceIncluded: z.literal(true),
  sourceApp: z.string().min(1).default('BanPrompt'),
  project: z.object({
    code: z.string().min(1),
    name: z.string().min(1),
    tpsoProvinceCode: z.string().min(1),
    tpsoProvinceName: z.string().default('ส่วนกลาง / กทม.'),
    pricePeriod: z.string().default('พ.ย. 2569'),
    usableAreaSqm: z.number().finite().min(0).default(0),
  }),
  pricingSettings: z
    .object({
      laborBasis: z.string().default('w480'),
      factorFMode: z.string().default('w481'),
      privatePct: z.number().finite().min(0).max(100).nullable().optional(),
      includeVat: z.boolean().default(true),
      constructionManagementEnabled: z.boolean().optional(),
      constructionManagementMode: z.string().nullable().optional(),
      approvalStatus: z.string().default('preliminary_unverified'),
    })
    .optional(),
  constructionManagement: z
    .object({
      enabled: z.boolean().optional(),
      active: z.boolean().optional(),
      durationMonths: z.number().finite().min(0).optional(),
      mode: z.string().optional(),
      percentagePct: z.number().finite().min(0).max(100).optional(),
      lumpSumAmount: z.number().finite().min(0).optional(),
      baseSubtotal: z.number().finite().min(0).optional(),
      total: z.number().finite().min(0).optional(),
      byOwnerCount: z.number().int().min(0).optional(),
      titleTh: z.string().optional(),
      ownerItems: z
        .array(
          z.object({
            lineId: z.string(),
            nameTh: z.string(),
            netQty: z.number().finite().min(0),
            unit: z.string(),
          })
        )
        .optional(),
    })
    .nullable()
    .optional(),
  factorF: z
    .object({
      withVat: z.number().finite().positive().default(1),
    })
    .optional(),
  totals: z.object({
    constructionDirectCost: z.number().finite().min(0).optional(),
    managementTotal: z.number().finite().min(0).optional(),
    managementByOwnerCount: z.number().int().min(0).optional(),
    materialTotal: z.number().finite().min(0),
    laborTotal: z.number().finite().min(0),
    directCost: z.number().finite().min(0),
    netTotalNoVat: z.number().finite().min(0),
    netTotalWithVat: z.number().finite().min(0),
    factorFWithVat: z.number().finite().positive().optional(),
  }),
  rows: z.array(bf1RowInputSchema).min(1),
});

export type ValidatedBf1Priced = z.infer<typeof bf1PricedPayloadSchema>;
