'use client';

import { useCallback, useEffect, useState } from 'react';
import type { DivisionBenchmark, EscrowPlanPreview } from '@/lib/boq/types';

export interface LiveBoqDocSummary {
  id: string;
  projectId: string | null;
  project?: { id: string; title: string; status: string } | null;
  problemNodeId: string | null;
  schemaVersion: string;
  formId: string;
  formVersion: string;
  sourceApp: string;
  projectCode: string;
  projectName: string;
  tpsoProvinceCode: string;
  tpsoProvinceName: string;
  pricePeriod: string;
  usableAreaSqm: number;
  laborBasis: string;
  factorFMode: string;
  factorFWithVat: number;
  includeVat: boolean;
  materialTotalSatang: number;
  laborTotalSatang: number;
  directCostSatang: number;
  netTotalNoVatSatang: number;
  netTotalWithVatSatang: number;
  sourceSha256: string;
  approvalStatus: string;
  lineCount: number;
  quoteCount: number;
  byDivision: DivisionBenchmark[];
}

export interface LiveBoqLineItem {
  id: string;
  lineId: string;
  divisionCode: string;
  nameTh: string;
  specTh: string;
  unit: string;
  netQty: number;
  wastePct: number;
  qtyWithWaste: number;
  materialUnitSatang: number;
  laborUnitSatang: number;
  materialTotalSatang: number;
  laborTotalSatang: number;
  lineTotalSatang: number;
  confidence: string;
  materialSource: string;
  laborBasis: string;
  isProjectX: boolean;
  note: string | null;
}

export interface LiveBoqDetailResponse {
  document: Omit<LiveBoqDocSummary, 'byDivision' | 'lineCount' | 'quoteCount'> & {
    lines: LiveBoqLineItem[];
    warnings: string[];
    coveragePct: number | null;
    project?: {
      id: string;
      title?: string;
      escrow?: { id: string; paymentMethod: string; status: string } | null;
    } | null;
  };
  byDivision: DivisionBenchmark[];
  defaultEscrowPlan: EscrowPlanPreview;
}

export const fmtThbExact = (satang: number) =>
  (satang / 100).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const fmtThbInt = (satang: number) =>
  Math.round(satang / 100).toLocaleString('th-TH');

export const fmtThbRawExact = (baht: number) =>
  baht.toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const approvalLabel = (status: string) =>
  status === 'certified' ? 'รับรองแล้ว' : 'อ้างอิงเบื้องต้น • รอผู้รับรอง';

export const approvalShortLabel = (status: string) =>
  status === 'certified' ? 'รับรองแล้ว' : 'ยอดอ้างอิง';

export const laborBasisLabel = (basis: string) =>
  basis === 'w480' ? 'ว480 (ราชการ)' : basis === 'market' ? 'ราคาตลาด' : basis;

export const factorFModeLabel = (mode: string) =>
  mode === 'w481' ? 'ว481' : mode === 'private' ? 'เอกชน' : mode;

export const confidenceMeta = (confidence: string): { label: string; colorClass: string } => {
  switch (confidence) {
    case 'verified':
      return { label: 'ยืนยันแล้ว', colorClass: 'text-[#059669]' };
    case 'reference':
      return { label: 'ราคาอ้างอิง', colorClass: 'text-[#0284C7]' };
    case 'missing':
      return { label: 'ยังไม่พบราคา', colorClass: 'text-[#FF1A1A]' };
    default:
      return { label: 'ราคาประเมิน รอตรวจยืนยัน', colorClass: 'text-[#D97706]' };
  }
};

export function useLiveBoqDocs() {
  const [docs, setDocs] = useState<LiveBoqDocSummary[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let alive = true;
    fetch('/api/boq/import', { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data?.success) {
          throw new Error(data?.error || 'โหลดข้อมูล BOQ จากฐานข้อมูลไม่สำเร็จ');
        }
        return Array.isArray(data.documents) ? (data.documents as LiveBoqDocSummary[]) : [];
      })
      .then((items) => {
        if (!alive) return;
        setDocs(items);
        setError(null);
        setSelectedDocId((prev) =>
          prev && items.some((d) => d.id === prev) ? prev : items[0]?.id ?? null
        );
      })
      .catch((err) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : 'เชื่อมต่อ API BOQ ไม่ได้');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [tick]);

  const selectedDoc = docs.find((d) => d.id === selectedDocId) ?? docs[0] ?? null;

  return { docs, selectedDocId, setSelectedDocId, selectedDoc, loading, error, reload };
}

export function useLiveBoqDetail(docId: string | null) {
  const [detail, setDetail] = useState<LiveBoqDetailResponse | null>(null);
  const [resolvedId, setResolvedId] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<{ id: string; message: string } | null>(null);

  useEffect(() => {
    if (!docId) return;
    let alive = true;
    fetch(`/api/boq/${encodeURIComponent(docId)}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data?.success || !data.document) {
          throw new Error(data?.error || 'โหลดรายละเอียด BOQ ไม่สำเร็จ');
        }
        return {
          document: data.document,
          byDivision: data.byDivision || [],
          defaultEscrowPlan: data.defaultEscrowPlan,
        } as LiveBoqDetailResponse;
      })
      .then((payload) => {
        if (!alive) return;
        setDetail(payload);
        setResolvedId(docId);
        setErrorState(null);
      })
      .catch((err) => {
        if (!alive) return;
        setErrorState({
          id: docId,
          message: err instanceof Error ? err.message : 'ดึงรายละเอียด BOQ ไม่ได้',
        });
      });
    return () => {
      alive = false;
    };
  }, [docId]);

  const currentDetail = docId && resolvedId === docId ? detail : null;
  const currentError = docId && errorState?.id === docId ? errorState.message : null;
  const loading = Boolean(docId) && !currentDetail && !currentError;

  return { detail: currentDetail, loading, error: currentError };
}
