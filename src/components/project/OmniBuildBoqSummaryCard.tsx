'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Layers, ShieldCheck, ArrowUpRight, CheckCircle2 } from 'lucide-react';

interface BoqDivisionApi {
  divisionCode: string;
  nameTh: string;
  benchmarkSatang: number;
}

interface BoqDocApi {
  id: string;
  projectId: string | null;
  projectCode: string;
  projectName: string;
  tpsoProvinceName: string;
  pricePeriod: string;
  materialTotalSatang: number;
  laborTotalSatang: number;
  directCostSatang: number;
  netTotalWithVatSatang: number;
  lineCount: number;
  approvalStatus: string;
  byDivision: BoqDivisionApi[];
}

interface OmniBuildBoqSummaryCardProps {
  projectId?: string;
  budgetThb?: number;
}

export default function OmniBuildBoqSummaryCard({
  projectId,
  budgetThb,
}: OmniBuildBoqSummaryCardProps) {
  const [boq, setBoq] = useState<BoqDocApi | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch('/api/boq/import', { cache: 'no-store' });
        const data = await res.json();
        if (alive && data?.success && Array.isArray(data.documents) && data.documents.length > 0) {
          const matched = projectId
            ? data.documents.find((d: BoqDocApi) => d.projectId === projectId)
            : null;
          setBoq(matched ?? data.documents[0]);
        }
      } catch {
        // leave empty fallback state
      } finally {
        if (alive) setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [projectId]);

  if (!loaded) {
    return (
      <section className="rounded-[22px] bg-white border border-slate-900/10 p-5 text-xs text-slate-500">
        กำลังโหลดข้อมูลต้นทุน BF-1...
      </section>
    );
  }

  if (!boq) {
    return (
      <section
        aria-label="โครงสร้างต้นทุน OmniBuild 5D Pro"
        className="rounded-[22px] bg-white border border-slate-900/10 p-5 text-slate-900 space-y-2"
      >
        <div className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.14em] uppercase text-[#0284C7]">
          <Layers className="w-3.5 h-3.5" />
          <span>SPEARHEAD 01 · OMNIBUILD 5D PRO</span>
        </div>
        <h3 className="text-sm font-black tracking-tight text-slate-900">
          ยังไม่มีไฟล์ BOQ จริงผูกกับระบบ
        </h3>
        <p className="text-xs text-slate-600">
          นำเข้าไฟล์ <code>priced.bf1.json</code> เพื่อแยกต้นทุนจริง Layer 1 และเทียบใบเสนอราคาช่าง
          {budgetThb ? ` (งบอ้างอิงหน้านี้ ฿${budgetThb.toLocaleString('th-TH')})` : ''}
        </p>
        <Link
          href="/boq"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#FF1A1A] hover:underline pt-1"
        >
          <span>ไปหน้าเช็ก BOQ และนำเข้าไฟล์</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    );
  }

  const layer1Satang = boq.directCostSatang;
  const totalSatang = boq.netTotalWithVatSatang;
  const layer2Satang = Math.max(0, totalSatang - layer1Satang);
  const layer1Pct = totalSatang > 0 ? Math.round((layer1Satang / totalSatang) * 100) : 0;
  const layer2Pct = Math.max(0, 100 - layer1Pct);
  const ubsThb = Math.round((layer2Satang * 0.1) / 100);
  const directorThb = Math.round((layer2Satang * 0.03) / 100);
  const juryThb = Math.round((layer2Satang * 0.02) / 100);

  const topDivisions = [...(boq.byDivision || [])]
    .filter((d) => d.benchmarkSatang > 0)
    .sort((a, b) => b.benchmarkSatang - a.benchmarkSatang)
    .slice(0, 3);

  return (
    <section
      aria-label="โครงสร้างต้นทุน OmniBuild 5D Pro"
      className="rounded-[22px] bg-white border border-slate-900/10 p-5 text-slate-900"
    >
      <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-900/[0.07]">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.14em] uppercase text-[#0284C7]">
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">BF-1 · {boq.projectCode} ({boq.lineCount} รายการ)</span>
          </div>
          <h3 className="mt-1 text-sm font-black tracking-tight text-slate-900">
            งบนี้แยกต้นทุนจริง Layer 1 กับ Layer 2 ยังไง
          </h3>
          <p className="text-[10.5px] text-slate-500 mt-0.5 truncate">
            {boq.tpsoProvinceName} ({boq.pricePeriod}) · {boq.approvalStatus === 'certified' ? 'รับรองแล้ว' : 'อ้างอิงเบื้องต้น'}
          </p>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500">
            Layer 1 ต้นทุนตรง ({layer1Pct}%)
          </div>
          <div className="mt-0.5 text-[24px] font-black leading-[0.88] tracking-[-0.04em] text-[#FF1A1A] tabular-nums">
            ฿{Math.round(layer1Satang / 100).toLocaleString('th-TH')}
          </div>
        </div>
      </div>

      {/* Top 3 Real BF-1 Divisions */}
      <div className="divide-y divide-slate-900/[0.07] text-xs">
        {topDivisions.map((div, idx) => (
          <div key={div.divisionCode} className="py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-semibold text-slate-900 truncate">
                <span className="text-[#FF1A1A] font-bold mr-2 tabular-nums">
                  0{idx + 1}
                </span>
                หมวด {div.divisionCode} · {div.nameTh}
              </div>
            </div>
            <div className="font-bold text-slate-900 tabular-nums shrink-0">
              ฿{Math.round(div.benchmarkSatang / 100).toLocaleString('th-TH')}
            </div>
          </div>
        ))}
      </div>

      {/* Layer 2 Waterfall Summary */}
      <div className="mt-1 pt-3 border-t border-slate-900/[0.07] space-y-2 text-[11px]">
        <div className="flex items-center justify-between text-slate-700">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
            <span>Layer 2 ส่วนดำเนินการ/Factor F + VAT ({layer2Pct}%)</span>
          </span>
          <span className="font-black text-slate-900 tabular-nums">
            ฿{Math.round(layer2Satang / 100).toLocaleString('th-TH')}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
            <span>
              UBS 10% (฿{ubsThb.toLocaleString('th-TH')}) · Director 3% (฿{directorThb.toLocaleString('th-TH')}) · ลูกขุน 2% (฿{juryThb.toLocaleString('th-TH')})
            </span>
          </span>
          <div className="flex items-center gap-3 font-bold">
            <Link href="/boq" className="text-[#FF1A1A] hover:underline inline-flex items-center gap-0.5">
              <span>เช็กใบเสนอราคา /boq</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
            <Link href="/wallet" className="text-[#0284C7] hover:underline inline-flex items-center gap-0.5">
              <span>ปลดล็อก 2/3 ใน Wallet</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
