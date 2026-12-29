'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Landmark,
  Banknote,
  ShieldCheck,
  Coins,
  Layers,
  KeyRound,
  CheckCircle2,
  Lock,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import { RAIL_SPECS, type RailKey } from './types';

const DEMO_DEAL_THB = 120000;
const LAYER1_BOQ_THB = Math.round(DEMO_DEAL_THB * 0.83);

function RailIcon({ id }: { id: RailKey }) {
  const cls = 'w-3.5 h-3.5 shrink-0';
  if (id === 'transfer') return <Landmark className={cls} />;
  if (id === 'cash') return <Banknote className={cls} />;
  if (id === 'crypto') return <ShieldCheck className={cls} />;
  if (id === 'coin') return <Coins className={cls} />;
  return <Layers className={cls} />;
}

export default function MultiRailVaultDemoPanel() {
  const [selectedRail, setSelectedRail] = useState<RailKey>('hybrid');
  const [released, setReleased] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [liveDeal, setLiveDeal] = useState<{ code: string; totalThb: number; layer1Thb: number } | null>(null);

  useEffect(() => {
    let alive = true;
    fetch('/api/boq/import', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        const first = d?.success && Array.isArray(d.documents) ? d.documents[0] : null;
        if (alive && first && first.netTotalWithVatSatang > 0) {
          setLiveDeal({
            code: first.projectCode,
            totalThb: Math.round(first.netTotalWithVatSatang / 100),
            layer1Thb: Math.round(first.directCostSatang / 100),
          });
        }
      })
      .catch(() => {
        // fallback cleanly to sandbox demo numbers
      });
    return () => {
      alive = false;
    };
  }, []);

  const dealTotalThb = liveDeal?.totalThb ?? DEMO_DEAL_THB;
  const layer1BoqThb = liveDeal?.layer1Thb ?? LAYER1_BOQ_THB;
  const layer2ProfitThb = Math.max(0, dealTotalThb - layer1BoqThb);
  const ubsShareThb = Math.round(layer2ProfitThb * 0.1);
  const directorShareThb = Math.round(layer2ProfitThb * 0.03);
  const juryShareThb = Math.round(layer2ProfitThb * 0.02);
  const governanceTotalThb = ubsShareThb + directorShareThb + juryShareThb;
  const netFloorThb = Math.round(governanceTotalThb * 1.15);

  const spec = RAIL_SPECS.find((r) => r.id === selectedRail) ?? RAIL_SPECS[0];
  const requiredReserveThb = Math.round((dealTotalThb * spec.depositRatioPct) / 100);

  return (
    <section
      aria-label="ตัวอย่างการแบ่งเงิน 4 ช่องทาง"
      className="rounded-[22px] bg-white border border-slate-900/10 p-4 text-[#0F172A]"
    >
      <div className="space-y-2 pb-3 border-b border-slate-900/[0.07]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.12em] text-slate-500">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#059669]" />
            <span>ตัวอย่างแบ่งเงิน</span>
            <span className="text-[#FF1A1A] font-black tabular-nums">{spec.code}</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-extrabold tabular-nums shrink-0">
            <KeyRound className="w-3.5 h-3.5 text-[#0284C7]" />
            <span className={released ? 'text-[#059669]' : 'text-[#D97706]'}>
              {released ? 'ปลดแล้ว 2/3' : 'รออีก 1 ฝ่าย'}
            </span>
          </div>
        </div>

        <h2 className="text-[15px] font-black tracking-tight text-[#0F172A] leading-snug">
          เงิน ฿{dealTotalThb.toLocaleString('th-TH')} จ่ายใครและปลดยังไง
        </h2>
      </div>

      {/* 5-mode channel switcher (wrapped cleanly, active 2px underline, no faded siblings) */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 pt-2 pb-0.5 border-b border-slate-900/[0.07]">
        {RAIL_SPECS.map((item) => {
          const isActive = item.id === selectedRail;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedRail(item.id)}
              className={`min-h-[36px] pb-1.5 flex items-center gap-1 whitespace-nowrap text-xs border-b-2 transition-colors ${
                isActive
                  ? 'border-[#FF1A1A] font-black text-[#0F172A]'
                  : 'border-transparent font-medium text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <RailIcon id={item.id} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active rail summary + poster reserve amount */}
      <div className="py-3.5 border-b border-slate-900/[0.07] space-y-2.5">
        <div>
          <div className="text-xs font-bold text-[#0284C7]">{spec.plainTitle}</div>
          <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">{spec.plainCap}</p>
        </div>

        <div>
          <div className="text-[10px] font-bold text-slate-500">ยอดกันพักหรือค้ำประกัน</div>
          <div className="mt-0.5 text-[32px] font-black leading-[0.9] tracking-[-0.04em] text-[#0F172A] tabular-nums">
            ฿{requiredReserveThb.toLocaleString('th-TH')}
          </div>
        </div>
      </div>

      {/* Plain 3-row ledger */}
      <div className="divide-y divide-slate-900/[0.07] text-xs">
        <div className="py-2.5 flex items-center justify-between gap-2">
          <span className="text-slate-700 min-w-0">
            <span className="font-bold text-[#FF1A1A] mr-2 tabular-nums">01</span>
            ค่าก่อสร้างและวัสดุจริง ({Math.round((layer1BoqThb / dealTotalThb) * 100)}%)
          </span>
          <span className="font-bold text-[#0F172A] tabular-nums shrink-0">
            ฿{layer1BoqThb.toLocaleString('th-TH')}
          </span>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-2">
          <span className="text-slate-700 min-w-0">
            <span className="font-bold text-[#FF1A1A] mr-2 tabular-nums">02</span>
            ค่าดำเนินการและภาษี ({Math.round((layer2ProfitThb / dealTotalThb) * 100)}%)
          </span>
          <span className="font-bold text-[#0F172A] tabular-nums shrink-0">
            ฿{layer2ProfitThb.toLocaleString('th-TH')}
          </span>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-2">
          <span className="text-slate-700 min-w-0">
            <span className="font-bold text-[#FF1A1A] mr-2 tabular-nums">03</span>
            กองทุนดูแลงานและส่วนกลาง
          </span>
          <span className="font-bold text-[#059669] tabular-nums shrink-0">
            ฿{governanceTotalThb.toLocaleString('th-TH')}
          </span>
        </div>
      </div>

      {/* Sole Brand Red CTA */}
      <div className="pt-3 mt-1 border-t border-slate-900/[0.07] space-y-2.5">
        <button
          type="button"
          onClick={() => setReleased((prev) => !prev)}
          className="w-full min-h-[42px] px-4 rounded-full bg-[#FF1A1A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97]"
        >
          <span>{released ? 'รีเซ็ตสถานะเป็นรอตรวจรับ' : 'จำลองอนุมัติปลดจ่าย 2 ใน 3'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center justify-between gap-2 text-[11px]">
          <Link href="/boq" className="min-h-[36px] inline-flex items-center font-bold text-[#0284C7] hover:underline">
            เปิดหน้าเช็กใบเสนอราคา
          </Link>
          <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
            {released ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#D97706]" />
            )}
            <span>{released ? 'ปลดจ่ายโหมดสาธิตแล้ว' : 'โหมดสาธิต'}</span>
          </span>
        </div>
      </div>

      {/* Opt-in deep accounting / legal / technical disclosure */}
      <div className="pt-1 border-t border-slate-900/[0.07]">
        <button
          type="button"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((prev) => !prev)}
          className="w-full min-h-[38px] flex items-center justify-between gap-2 text-xs font-bold text-slate-700 hover:text-[#0F172A]"
        >
          <span>ดูเงื่อนไขบัญชี ภาษี และกุญแจ 2 ใน 3</span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 transition-transform ${
              showDetails ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>

        {showDetails && (
          <div className="pt-2 pb-1 space-y-2 text-[11px] text-slate-600 border-t border-slate-900/[0.06]">
            <div className="font-mono text-[10px] text-slate-500">
              {liveDeal ? `BF-1 DB · ${liveDeal.code}` : 'LIVE SANDBOX SIMULATOR'} · {spec.headline}
            </div>
            <p className="font-semibold text-[#0F172A]">{spec.capLabel}</p>
            <p className="leading-relaxed">{spec.mechanism}</p>
            <div className="space-y-1 pt-1 border-t border-slate-900/[0.06]">
              <div>
                <span className="font-semibold text-[#0F172A]">การจัดบัญชี: </span>
                {spec.accountingTag}
              </div>
              <div>
                <span className="font-semibold text-[#0F172A]">ระยะเวลาโอน: </span>
                {spec.settlementTime}
              </div>
              <div className="tabular-nums">
                Layer 1: ฿{layer1BoqThb.toLocaleString('th-TH')} · Layer 2: ฿{layer2ProfitThb.toLocaleString('th-TH')}
              </div>
              <div className="tabular-nums">
                Director 3%: ฿{directorShareThb.toLocaleString('th-TH')} · ลูกขุน 2%: ฿{juryShareThb.toLocaleString('th-TH')} · UBS 10%: ฿{ubsShareThb.toLocaleString('th-TH')}
              </div>
              <div className="tabular-nums">
                Net Floor: ฿{netFloorThb.toLocaleString('th-TH')} · บริษัทรับสุทธิอย่างน้อย 50% ของ Net Fee
              </div>
            </div>
            {released && (
              <p className="text-[#059669] font-semibold">
                บันทึกปลดล็อกโหมดสาธิตสำเร็จ (Ledger Proof + WHT 50 ทวิอัตโนมัติ)
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
