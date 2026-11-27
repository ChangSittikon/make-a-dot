'use client';

import React from 'react';
import Link from 'next/link';
import { Layers, ShieldCheck, ArrowUpRight, CheckCircle2 } from 'lucide-react';

interface OmniBuildBoqSummaryCardProps {
  budgetThb?: number;
}

export default function OmniBuildBoqSummaryCard({ budgetThb }: OmniBuildBoqSummaryCardProps) {
  const contractTotal = budgetThb && budgetThb > 0 ? budgetThb : 120000;
  const boqMaterialsThb = Math.round(contractTotal * 0.62);
  const siteLaborThb = Math.round(contractTotal * 0.18);
  const supervisionThb = Math.round(contractTotal * 0.03);
  const layer1Total = boqMaterialsThb + siteLaborThb + supervisionThb; // 83%
  const layer2Profit = Math.max(0, contractTotal - layer1Total); // 17%
  const ubsShare = Math.round(layer2Profit * 0.1);
  const directorShare = Math.round(layer2Profit * 0.03);
  const juryShare = Math.round(layer2Profit * 0.02);

  const items = [
    {
      idx: '01',
      name: 'เหล็กโครงสร้างและคอนกรีตผสมเสร็จ',
      note: 'โอนตรงคู่ค้า + เครดิตวัสดุ 15-30 วัน',
      amount: Math.round(boqMaterialsThb * 0.58),
    },
    {
      idx: '02',
      name: 'กระเบื้อง สุขภัณฑ์ และงานระบบไฟ-ประปา',
      note: '3-Way Matching เทียบ PO หน้างาน',
      amount: boqMaterialsThb - Math.round(boqMaterialsThb * 0.58),
    },
    {
      idx: '03',
      name: 'ค่าแรงช่างติดตั้ง + งบคุมงาน (3%)',
      note: 'ปลดจ่ายตามงวดงาน 2 ใน 3 กุญแจ',
      amount: siteLaborThb + supervisionThb,
    },
  ];

  return (
    <section
      aria-label="โครงสร้างต้นทุน OmniBuild 5D Pro"
      className="rounded-[22px] bg-white border border-slate-900/10 p-5 text-slate-900"
    >
      <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-900/[0.07]">
        <div>
          <div className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.14em] uppercase text-[#0284C7]">
            <Layers className="w-3.5 h-3.5" />
            <span>SPEARHEAD 01 • OMNIBUILD 5D PRO</span>
          </div>
          <h3 className="mt-1 text-sm font-black tracking-tight text-slate-900">
            งบนี้แยกต้นทุนจริง Layer 1 กับกำไร Layer 2 ยังไง
          </h3>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500">
            Layer 1 BOQ จริง (83%)
          </div>
          <div className="mt-0.5 text-[28px] font-black leading-[0.88] tracking-[-0.04em] text-[#FF1A1A] tabular-nums">
            ฿{layer1Total.toLocaleString('en-US')}
          </div>
        </div>
      </div>

      {/* Material & Labor Ledger */}
      <div className="divide-y divide-slate-900/[0.07] text-xs">
        {items.map((item) => (
          <div key={item.idx} className="py-2.5 flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-slate-900">
                <span className="text-[#FF1A1A] font-bold mr-2 tabular-nums">{item.idx}</span>
                {item.name}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{item.note}</div>
            </div>
            <div className="font-bold text-slate-900 tabular-nums shrink-0">
              ฿{item.amount.toLocaleString('en-US')}
            </div>
          </div>
        ))}
      </div>

      {/* Layer 2 Waterfall Summary */}
      <div className="mt-1 pt-3 border-t border-slate-900/[0.07] space-y-2 text-[11px]">
        <div className="flex items-center justify-between text-slate-700">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
            <span>Layer 2 กำไรสุทธิหลังคืนเงินต้น 100% (17%)</span>
          </span>
          <span className="font-black text-slate-900 tabular-nums">
            ฿{layer2Profit.toLocaleString('en-US')}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
            <span>
              UBS 10% (฿{ubsShare}) • Director 3% (฿{directorShare}) • ลูกขุน 3 คน 2% (฿{juryShare})
            </span>
          </span>
          <div className="flex items-center gap-3 font-bold">
            <Link href="/wallet" className="text-[#0284C7] hover:underline inline-flex items-center gap-0.5">
              <span>ทดลองปลดล็อก 2/3 ใน Wallet</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
            <Link href="/pitch" className="text-slate-700 hover:text-[#FF1A1A] inline-flex items-center gap-0.5">
              <span>ดูสมมติฐาน Pitch</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
