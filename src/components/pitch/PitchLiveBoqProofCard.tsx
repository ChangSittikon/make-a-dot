'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

interface LiveBoqDoc {
  id: string;
  projectCode: string;
  projectName: string;
  tpsoProvinceName: string;
  pricePeriod: string;
  usableAreaSqm: number;
  materialTotalSatang: number;
  laborTotalSatang: number;
  directCostSatang: number;
  netTotalWithVatSatang: number;
  approvalStatus: string;
  lineCount: number;
  quoteCount: number;
}

const fmtThbExact = (satang: number) =>
  (satang / 100).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtThbInt = (satang: number) => Math.round(satang / 100).toLocaleString('th-TH');

export function PitchLiveBoqProofCard() {
  const [doc, setDoc] = useState<LiveBoqDoc | null>(null);
  const [sourceState, setSourceState] = useState<'loading' | 'live' | 'empty'>('loading');

  useEffect(() => {
    let alive = true;
    fetch('/api/boq/import', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!alive) return;
        const first: LiveBoqDoc | undefined = data?.documents?.[0];
        if (data?.success && first) {
          setDoc(first);
          setSourceState('live');
        } else {
          setSourceState('empty');
        }
      })
      .catch(() => {
        if (alive) setSourceState('empty');
      });
    return () => {
      alive = false;
    };
  }, []);

  if (sourceState === 'loading') {
    return (
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 text-xs text-slate-500">
        กำลังดึงข้อมูล BF-1 ล่าสุดจากฐานข้อมูล...
      </div>
    );
  }

  if (sourceState === 'empty' || !doc) {
    return (
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 flex items-center justify-between gap-3">
        <div className="text-xs text-slate-600">
          ยังไม่ได้นำเข้าไฟล์ <span className="font-bold text-slate-900">priced.bf1.json</span> ในฐานข้อมูลนี้
        </div>
        <Link
          href="/boq"
          className="text-xs font-bold text-[#FF1A1A] whitespace-nowrap inline-flex items-center gap-0.5"
        >
          <span>เปิด /boq</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  const layer2Satang = Math.max(0, doc.netTotalWithVatSatang - doc.directCostSatang);
  const perSqm =
    doc.usableAreaSqm > 0 ? Math.round(doc.netTotalWithVatSatang / 100 / doc.usableAreaSqm) : null;

  return (
    <section
      aria-label="หลักฐานเชื่อมระบบ BF-1 จริง"
      className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-3"
    >
      <div className="space-y-2 pb-3 border-b border-slate-900/[0.07]">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500 whitespace-nowrap">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#059669] shrink-0" />
            <span>LIVE DB · {doc.projectCode.toUpperCase()}</span>
          </div>
          <h3 className="mt-1 text-sm font-black tracking-tight text-slate-900 leading-snug">
            ต้นแบบสาย 01 ต่อครบ 3 แอปแล้ว
          </h3>
          <p className="text-[10.5px] text-slate-500 truncate mt-0.5">
            {doc.projectName} · {doc.tpsoProvinceName} ({doc.pricePeriod})
          </p>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1">
          <div className="text-[28px] font-black leading-[0.9] tracking-[-0.04em] text-[#FF1A1A] tabular-nums">
            ฿{fmtThbExact(doc.netTotalWithVatSatang)}
          </div>
          <div className="text-[10px] font-semibold text-slate-600 tabular-nums">
            รวม Factor F + VAT{perSqm !== null ? ` · ฿${perSqm.toLocaleString('th-TH')}/ตร.ม.` : ''}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 divide-x divide-slate-900/[0.07] text-[10.5px] pb-3 border-b border-slate-900/[0.07]">
        <div className="pr-2">
          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
            Layer 1 ตรง
          </div>
          <div className="font-extrabold text-slate-900 tabular-nums mt-0.5">
            ฿{fmtThbInt(doc.directCostSatang)}
          </div>
        </div>
        <div className="px-2">
          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
            Layer 2 / VAT
          </div>
          <div className="font-extrabold text-slate-900 tabular-nums mt-0.5">
            ฿{fmtThbInt(layer2Satang)}
          </div>
        </div>
        <div className="pl-2">
          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
            BF-1 Rows
          </div>
          <div className="font-extrabold text-[#059669] tabular-nums mt-0.5">
            {doc.lineCount} รายการ
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-600">
        <span>
          3D SketchUp &rarr; บ้านพร้อม BF-1 &rarr; Make a Dot <span className="font-bold text-slate-900">/boq</span>
          {doc.approvalStatus !== 'certified' ? ' · อ้างอิงเบื้องต้นรอผู้รับรอง' : ''}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-900/[0.07] text-xs font-bold">
        <Link
          href="/boq"
          className="min-h-[36px] text-[#FF1A1A] hover:underline inline-flex items-center gap-0.5"
        >
          <span>ทดลองเช็กใบเสนอราคา /boq</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          href="/wallet"
          className="min-h-[36px] text-[#0284C7] hover:underline inline-flex items-center gap-0.5"
        >
          <span>คลังพักมูลค่า 2/3 /wallet</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
