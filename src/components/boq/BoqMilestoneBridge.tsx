'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ShieldCheck, AlertTriangle, Lock, ChevronDown } from 'lucide-react';
import { RAIL_POLICIES, type DivisionBenchmark, type EscrowRailKey, type OwnerScopeItem } from '@/lib/boq/types';
import { build7MilestonePlan } from '@/lib/boq/compare';

interface BoqMilestoneBridgeProps {
  boqDocumentId: string;
  divisions: DivisionBenchmark[];
  directCostSatang: number;
  netTotalWithVatSatang: number;
  ownerScopeItems?: OwnerScopeItem[];
  existingProjectId: string | null;
  hasExistingEscrow: boolean;
  onCommitted: (projectId: string) => void;
}

const PLAIN_RAIL_LABEL: Record<EscrowRailKey, string> = {
  HYBRID_4_RAIL: 'ผสม 4 ช่องทาง',
  BANK_TRANSFER: 'เงินโอน',
  FIELD_CASH: 'เงินสดมีพยาน',
  USDT_SMART_VAULT: 'USDT',
  DOT_COIN: 'Dot Coin',
};

export default function BoqMilestoneBridge({
  boqDocumentId,
  divisions,
  directCostSatang,
  netTotalWithVatSatang,
  ownerScopeItems = [],
  existingProjectId,
  hasExistingEscrow,
  onCommitted,
}: BoqMilestoneBridgeProps) {
  const [rail, setRail] = useState<EscrowRailKey>('HYBRID_4_RAIL');
  const [committing, setCommitting] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showOwnerScope, setShowOwnerScope] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const plan = useMemo(
    () => build7MilestonePlan(divisions, directCostSatang, netTotalWithVatSatang, rail, ownerScopeItems),
    [divisions, directCostSatang, netTotalWithVatSatang, rail, ownerScopeItems]
  );

  const activePolicy = RAIL_POLICIES.find((p) => p.id === rail) ?? RAIL_POLICIES[0];

  const handleLockEscrowPlan = async () => {
    setCommitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/boq/${boqDocumentId}/escrow-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod: rail, mode: 'COMMIT' }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setStatusMsg({ kind: 'err', text: data?.error || 'สร้างแผนงวดเงินไม่สำเร็จ' });
      } else {
        setStatusMsg({
          kind: 'ok',
          text: data.alreadyExists
            ? 'เอกสารนี้บันทึกแผน 7 งวดไว้แล้ว'
            : 'สร้างโปรเจกต์และบันทึกแผน 7 งวดสำเร็จ',
        });
        if (data.projectId) onCommitted(data.projectId);
      }
    } catch {
      setStatusMsg({ kind: 'err', text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' });
    } finally {
      setCommitting(false);
    }
  };

  return (
    <section
      aria-label="แบ่งงวดจ่าย 4 ช่องทาง"
      className="rounded-[22px] bg-white border border-slate-900/10 p-4 text-[#0F172A]"
    >
      <div className="space-y-2 pb-3 border-b border-slate-900/[0.07]">
        <div className="text-[10px] font-bold tracking-[0.14em] text-slate-500">
          <span className="text-[#FF1A1A] font-black mr-1.5 tabular-nums">04</span>
          แผนแบ่งจ่ายงวดงาน
        </div>
        <h2 className="text-[15px] font-black tracking-tight text-[#0F172A]">
          แบ่งจ่าย 7 งวดผ่าน 4 ช่องทาง
        </h2>
        <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] tabular-nums">
          <div>
            <span className="text-slate-500 block text-[10px] font-bold">ค่าก่อสร้างจริง</span>
            <span className="font-extrabold text-[#0F172A]">
              ฿{Math.round(plan.layer1DirectSatang / 100).toLocaleString('th-TH')}
            </span>
          </div>
          <div className="text-right">
            <span className="text-slate-500 block text-[10px] font-bold">ส่วนต่างและภาษี</span>
            <span className="font-extrabold text-[#0F172A]">
              ฿{Math.round(plan.layer2SpreadSatang / 100).toLocaleString('th-TH')}
            </span>
          </div>
        </div>
      </div>

      {/* 4-Rail Selector (Wrapped cleanly, thick active underline, zero faded siblings) */}
      <div className="flex flex-wrap gap-x-3.5 gap-y-1 pt-2.5 pb-0.5 border-b border-slate-900/[0.07]">
        {RAIL_POLICIES.map((p) => {
          const isActive = p.id === rail;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setRail(p.id)}
              className={`min-h-[38px] pb-1.5 whitespace-nowrap text-xs border-b-2 transition-colors ${
                isActive
                  ? 'border-[#FF1A1A] font-black text-[#0F172A]'
                  : 'border-transparent font-medium text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <span className="text-[#FF1A1A] mr-1 tabular-nums">{p.code}</span>
              {PLAIN_RAIL_LABEL[p.id]}
            </button>
          );
        })}
      </div>

      <div className="py-2.5 border-b border-slate-900/[0.07] text-xs space-y-1">
        <div className="font-bold text-[#0284C7]">{activePolicy.shortCap}</div>
        {(plan.managementAllocatedSatang ?? 0) > 0 && (
          <p className="text-slate-600 font-medium tabular-nums text-[11px]">
            รวมค่าจัดการงานก่อสร้าง ฿{Math.round((plan.managementAllocatedSatang ?? 0) / 100).toLocaleString('th-TH')} เฉลี่ยตามสัดส่วนงวดงานแล้ว
          </p>
        )}
        {plan.fxBufferSatang > 0 && (
          <p className="text-[#D97706] font-semibold tabular-nums text-[11px]">
            กันสำรองอัตราแลกเปลี่ยน 2%: ฿{Math.round(plan.fxBufferSatang / 100).toLocaleString('th-TH')}
          </p>
        )}
      </div>

      <div className="divide-y divide-slate-900/[0.07] text-xs">
        {plan.milestones.map((m) => (
          <div key={m.order} className="py-2.5 flex items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-[#0F172A] leading-snug">{m.title}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{m.railHint}</div>
              {m.capWarning && (
                <div className="mt-1 flex items-start gap-1 text-[10.5px] font-semibold text-[#D97706]">
                  <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                  <span>{m.capWarning}</span>
                </div>
              )}
            </div>
            <div className="text-right shrink-0 tabular-nums">
              <div className="font-extrabold text-[#0F172A]">
                ฿{Math.round(m.amountSatang / 100).toLocaleString('th-TH')}
              </div>
              <div className="text-[10.5px] text-slate-500">{m.sharePct.toFixed(1)}%</div>
            </div>
          </div>
        ))}
      </div>

      {ownerScopeItems.length > 0 && (
        <div className="border-t border-slate-900/[0.07] pt-1">
          <button
            type="button"
            aria-expanded={showOwnerScope}
            onClick={() => setShowOwnerScope((prev) => !prev)}
            className="w-full min-h-[38px] flex items-center justify-between gap-2 text-xs font-bold text-[#0284C7] hover:text-[#0F172A]"
          >
            <span>ขอบเขตที่เจ้าของบ้านจ่ายเอง ({ownerScopeItems.length} รายการ · ฿0 ในคลังพัก)</span>
            <ChevronDown
              className={`w-4 h-4 shrink-0 transition-transform ${
                showOwnerScope ? 'rotate-180 text-[#FF1A1A]' : ''
              }`}
            />
          </button>
          {showOwnerScope && (
            <ul className="pt-1 pb-2 divide-y divide-slate-900/[0.06] text-[11px] text-slate-600">
              {ownerScopeItems.map((item) => (
                <li key={item.lineId} className="py-1.5 flex items-start justify-between gap-2">
                  <span className="min-w-0 break-words text-[#0F172A]">{item.nameTh}</span>
                  <span className="shrink-0 tabular-nums text-slate-500">
                    {item.netQty} {item.unit}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="border-t border-slate-900/[0.07] pt-1">
        <button
          type="button"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((prev) => !prev)}
          className="w-full min-h-[38px] flex items-center justify-between gap-2 text-xs font-bold text-slate-700 hover:text-[#0F172A]"
        >
          <span>ดูสัดส่วนค่าดูแลระบบและเงื่อนไขช่องทาง</span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 transition-transform ${
              showDetails ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>

        {showDetails && (
          <div className="pt-2 pb-2 space-y-2 text-[11px] text-slate-600 border-t border-slate-900/[0.06]">
            <p className="leading-relaxed">
              <span className="font-bold text-[#0F172A]">{activePolicy.label}: </span>
              {activePolicy.note}
            </p>
            <div className="flex items-start gap-1.5 tabular-nums text-slate-700">
              <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
              <span>
                Layer 1 ต้นทุนตรง ฿{Math.round(plan.layer1DirectSatang / 100).toLocaleString('th-TH')} ·
                Layer 2 ส่วนต่างและภาษี ฿{Math.round(plan.layer2SpreadSatang / 100).toLocaleString('th-TH')}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 tabular-nums text-[10.5px] text-slate-500">
              <span>UBS 10%: ฿{Math.round(plan.ubsShareSatang / 100).toLocaleString('th-TH')}</span>
              <span>Director 3%: ฿{Math.round(plan.directorGovSatang / 100).toLocaleString('th-TH')}</span>
              <span>ลูกขุน 2%: ฿{Math.round(plan.juryPoolSatang / 100).toLocaleString('th-TH')}</span>
              <span>เพดาน Dot Coin: ฿{Math.round(plan.maxDotCoinSatang / 100).toLocaleString('th-TH')}</span>
            </div>
            <p className="text-[10.5px] text-slate-500">
              ทุกงวดจ่ายใช้การอนุมัติกุญแจ 2 ใน 3 ฝ่าย เพื่อลดความเสี่ยงการโอนผิดหรือทิ้งงาน
            </p>
          </div>
        )}
      </div>

      <div className="pt-3 mt-1 border-t border-slate-900/[0.07] space-y-3">
        <button
          type="button"
          disabled={committing || hasExistingEscrow}
          onClick={handleLockEscrowPlan}
          className={`w-full min-h-[44px] px-4 rounded-full border bg-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
            hasExistingEscrow
              ? 'border-[#059669]/40 text-[#059669] cursor-default'
              : 'border-slate-900 text-[#0F172A] hover:border-[#FF1A1A] hover:text-[#FF1A1A] disabled:opacity-55'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>
            {hasExistingEscrow
              ? 'บันทึกแผน 7 งวดเรียบร้อยแล้ว'
              : committing
              ? 'กำลังสร้างแผน...'
              : 'บันทึกแผน 7 งวดงาน'}
          </span>
        </button>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold">
          <Link href="/board" className="min-h-[36px] text-slate-700 hover:text-[#FF1A1A] inline-flex items-center gap-0.5">
            <span>ตั้งโจทย์ที่บอร์ด</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link href="/wallet" className="min-h-[36px] text-[#0284C7] hover:underline inline-flex items-center gap-0.5">
            <span>เปิดกระเป๋าเงิน</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          {existingProjectId && (
            <Link
              href={`/project/${existingProjectId}`}
              className="min-h-[36px] text-[#059669] hover:underline inline-flex items-center gap-0.5"
            >
              <span>เปิดหน้าโปรเจกต์</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {statusMsg && (
        <p
          className={`mt-2 text-xs font-semibold ${
            statusMsg.kind === 'ok' ? 'text-[#059669]' : 'text-[#FF1A1A]'
          }`}
        >
          {statusMsg.text}
        </p>
      )}
    </section>
  );
}
