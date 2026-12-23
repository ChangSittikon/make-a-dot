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
} from 'lucide-react';

type RailKey = 'hybrid' | 'transfer' | 'cash' | 'crypto' | 'coin';

interface RailDemoSpec {
  id: RailKey;
  code: string;
  label: string;
  headline: string;
  capLabel: string;
  mechanism: string;
  accountingTag: string;
  settlementTime: string;
  depositRatioPct: number;
}

const RAIL_SPECS: RailDemoSpec[] = [
  {
    id: 'hybrid',
    code: '01',
    label: 'ผสมผสาน 4 ช่องทาง',
    headline: 'Multi-Rail 2-of-3 Smart Escrow',
    capLabel: 'แยก Layer 1 โอน/เครดิตวัสดุ + Layer 2 โอน/USDT/Coin ตามเพดาน',
    mechanism: 'จับคู่ใบ PO วัสดุ (เงินโอน/เครดิต 15-30 วัน) ร่วมกับการปลดกำไรสุทธิหลังครบ 2/3 กุญแจ',
    accountingTag: 'TFRS 15 Agent + Escrow Liability',
    settlementTime: 'T+0 หลังตรวจรับ 2/3',
    depositRatioPct: 100,
  },
  {
    id: 'transfer',
    code: '02',
    label: 'เงินโอน',
    headline: 'Bank Escrow Transfer',
    capLabel: 'ไม่มีเพดาน (เหมาะสำหรับดีล BOQ >= 100,000 บ.)',
    mechanism: 'จ่ายตรงบัญชีซัพพลายเออร์ตามงวดงาน ตัดโอกาสผู้รับเหมาหมุนเงินผิดประเภท',
    accountingTag: 'Escrow Liability + WHT 50 ทวิ',
    settlementTime: '15 นาที - 1 วันทำการ',
    depositRatioPct: 100,
  },
  {
    id: 'cash',
    code: '03',
    label: 'เงินสด + Deposit',
    headline: 'Field-Verified Cash + Fee Deposit',
    capLabel: 'เพดาน <= 20,000 บ./Bounty หรือ <= 50,000 บ./งวดโครงการ',
    mechanism: 'ช่าง/Director ล็อกเงินค้ำค่าธรรมเนียมล่วงหน้า 15%-20% ในระบบ ก่อนส่งมอบเงินสดพร้อมรูปถ่ายและ OTP 2 ฝ่าย',
    accountingTag: 'e-Cash Voucher + Fee Deposit Offset',
    settlementTime: 'ทันทีที่จุดส่งมอบงาน',
    depositRatioPct: 20,
  },
  {
    id: 'crypto',
    code: '04',
    label: 'USDT Vault',
    headline: 'Non-Custodial 2-of-3 USDT (Testnet Sim)',
    capLabel: 'เพดาน <= 3,000 USDT/งาน หรือ <= 15,000 USDT/โครงการ + FX Buffer 2%',
    mechanism: 'โอนตรงจาก Safe 2-of-3 Multi-Sig ระหว่างกระเป๋าผู้ลงทุนและผู้รับงาน แพลตฟอร์มไม่ถือครอง Private Key เงินต้น และกัน FX Buffer 2%',
    accountingTag: 'Non-Custodial Hash + SEC Exchange Conversion',
    settlementTime: 'On-chain ~30 วินาที (โหมดสาธิต)',
    depositRatioPct: 102,
  },
  {
    id: 'coin',
    code: '05',
    label: 'Dot Coin',
    headline: 'Closed-Loop Cross-Industry Credit',
    capLabel: 'จำกัดใช้จ่ายเฉพาะ Layer 2 ไม่เกิน <= 20% ของมูลค่าดีล (ห้ามใช้กับแรงงาน/ภาษี)',
    mechanism: 'สมุดบัญชีแต้มปิดสำหรับแลกเปลี่ยนเครื่องมือ คำปรึกษา และส่วนลดค่าธรรมเนียมข้าม 12+1 อุตสาหกรรม',
    accountingTag: 'Closed-Loop Deferred Credit (Non-Legal Tender)',
    settlementTime: 'อัปเดตสมุดบัญชีทันที',
    depositRatioPct: 20,
  },
];

const DEMO_DEAL_THB = 120000;
const LAYER1_BOQ_THB = Math.round(DEMO_DEAL_THB * 0.83); // 99,600 THB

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
  const netFloorThb = Math.round((ubsShareThb + directorShareThb + juryShareThb) * 1.15);

  const spec = RAIL_SPECS.find((r) => r.id === selectedRail) ?? RAIL_SPECS[0];
  const requiredReserveThb = Math.round((dealTotalThb * spec.depositRatioPct) / 100);

  return (
    <section
      aria-label="คลังพักมูลค่า 4 ช่องทางและกุญแจ 2 ใน 3"
      className="rounded-[22px] bg-white border border-slate-900/10 p-5 text-slate-900"
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-900/[0.07]">
        <div>
          <div className="flex items-center gap-2 text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#059669]" />
            <span>{liveDeal ? `BF-1 DB · ${liveDeal.code}` : 'LIVE SANDBOX SIMULATOR'}</span>
            <span className="text-[#FF1A1A] font-black">{spec.code}</span>
          </div>
          <h2 className="mt-1 text-base font-black tracking-tight text-slate-900">
            เงิน ฿{dealTotalThb.toLocaleString('en-US')} นี้เข้าใครและปลดล็อกยังไง
          </h2>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500">
            สถานะกุญแจ
          </div>
          <div className="mt-0.5 flex items-center justify-end gap-1.5 text-xs font-extrabold tabular-nums">
            <KeyRound className="w-3.5 h-3.5 text-[#0284C7]" />
            <span className={released ? 'text-[#059669]' : 'text-[#D97706]'}>
              {released ? '2 / 3 อนุมัติปลดจ่าย' : '1 / 3 รอตรวจรับงวด'}
            </span>
          </div>
        </div>
      </div>

      {/* 5-Mode Value Rail Switcher (no faded siblings, active gets thick bottom bar) */}
      <div className="flex gap-3 overflow-x-auto pt-3 pb-1 border-b border-slate-900/[0.07] scrollbar-none">
        {RAIL_SPECS.map((item) => {
          const isActive = item.id === selectedRail;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedRail(item.id)}
              className={`min-h-[36px] pb-2 flex items-center gap-1.5 whitespace-nowrap text-xs transition-all duration-200 border-b-2 ${
                isActive
                  ? 'border-[#FF1A1A] font-black text-slate-900'
                  : 'border-transparent font-medium text-slate-600 hover:text-slate-900'
              }`}
            >
              <RailIcon id={item.id} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Rail Spec + Poster Figure */}
      <div className="py-4 border-b border-slate-900/[0.07] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1 max-w-md">
          <div className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-[#0284C7]">
            {spec.headline}
          </div>
          <p className="text-xs font-semibold text-slate-900">{spec.capLabel}</p>
          <p className="text-[11px] text-slate-600 leading-relaxed">{spec.mechanism}</p>
        </div>

        <div className="sm:text-right shrink-0">
          <div className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500">
            วงเงินล็อก / ค้ำค่าธรรมเนียม
          </div>
          <div className="mt-1 text-[30px] font-black leading-[0.9] tracking-[-0.04em] text-slate-900 tabular-nums">
            ฿{requiredReserveThb.toLocaleString('en-US')}
          </div>
          <div className="mt-1 text-[10px] font-medium text-slate-500">
            {spec.accountingTag}
          </div>
        </div>
      </div>

      {/* Layer 1 vs Layer 2 Ledger (1px hairlines, zero nested boxes) */}
      <div className="divide-y divide-slate-900/[0.07] text-xs">
        <div className="py-2.5 flex items-center justify-between gap-2">
          <span className="text-slate-600">
            <span className="font-bold text-[#FF1A1A] mr-2 tabular-nums">01</span>
            Layer 1 ต้นทุนตรง BF-1 ({Math.round((layer1BoqThb / dealTotalThb) * 100)}%)
          </span>
          <span className="font-bold text-slate-900 tabular-nums">
            ฿{layer1BoqThb.toLocaleString('en-US')}
          </span>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-2">
          <span className="text-slate-600">
            <span className="font-bold text-[#FF1A1A] mr-2 tabular-nums">02</span>
            Layer 2 ส่วนต่างกำไร/Factor F + VAT ({Math.round((layer2ProfitThb / dealTotalThb) * 100)}%)
          </span>
          <span className="font-bold text-slate-900 tabular-nums">
            ฿{layer2ProfitThb.toLocaleString('en-US')}
          </span>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-2">
          <span className="text-slate-600">
            <span className="font-bold text-[#FF1A1A] mr-2 tabular-nums">03</span>
            Governance 5% (Director 3% + ลูกขุน 2%) + UBS 10%
          </span>
          <span className="font-bold text-[#059669] tabular-nums">
            ฿{directorShareThb.toLocaleString('en-US')} + ฿{juryShareThb.toLocaleString('en-US')} + ฿{ubsShareThb.toLocaleString('en-US')}
          </span>
        </div>
      </div>

      {/* 3-Way Matching & Interactive 2-of-3 Toggle (Sole Brand Red CTA mass) */}
      <div className="pt-3.5 mt-1 border-t border-slate-900/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
          <Link href="/boq" className="font-bold text-[#0284C7] hover:underline">
            เปิดหน้าเช็ก BOQ 12 หมวด
          </Link>
          <span className="inline-flex items-center gap-1">
            {released ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#D97706]" />
            )}
            <span>{released ? `โอนครบตาม ${spec.settlementTime}` : 'บริษัทรับสุทธิ >= 50% ของ Net Fee'}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setReleased((prev) => !prev)}
          className="min-h-[38px] px-4 py-2 rounded-full bg-[#FF1A1A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97] shrink-0"
        >
          <span>{released ? 'รีเซ็ตสถานะเป็น 1/3 กุญแจ' : 'จำลองกดอนุมัติกุญแจ 2 ใน 3'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {released && (
        <div className="mt-3 pt-2.5 border-t border-slate-900/[0.07] flex items-center justify-between text-[11px] text-[#059669] font-semibold">
          <span>บันทึกปลดล็อกโหมดสาธิตสำเร็จ (Ledger Proof + WHT 50 ทวิอัตโนมัติ)</span>
          <span className="tabular-nums text-slate-700">
            Net Floor ฿{netFloorThb.toLocaleString('en-US')}
          </span>
        </div>
      )}
    </section>
  );
}
