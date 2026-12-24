'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ShieldCheck, AlertTriangle, Lock } from 'lucide-react';
import { RAIL_POLICIES, type DivisionBenchmark, type EscrowRailKey } from '@/lib/boq/types';
import { build7MilestonePlan } from '@/lib/boq/compare';

interface BoqMilestoneBridgeProps {
  boqDocumentId: string;
  divisions: DivisionBenchmark[];
  directCostSatang: number;
  netTotalWithVatSatang: number;
  existingProjectId: string | null;
  hasExistingEscrow: boolean;
  onCommitted: (projectId: string) => void;
}

export default function BoqMilestoneBridge({
  boqDocumentId,
  divisions,
  directCostSatang,
  netTotalWithVatSatang,
  existingProjectId,
  hasExistingEscrow,
  onCommitted,
}: BoqMilestoneBridgeProps) {
  const [rail, setRail] = useState<EscrowRailKey>('HYBRID_4_RAIL');
  const [committing, setCommitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const plan = useMemo(
    () => build7MilestonePlan(divisions, directCostSatang, netTotalWithVatSatang, rail),
    [divisions, directCostSatang, netTotalWithVatSatang, rail]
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
            ? 'เอกสารนี้ผูกตู้เซฟงวดงานไว้แล้ว'
            : 'สร้างโปรเจกต์ + ตู้เซฟ 7 งวดงานกุญแจ 2 ใน 3 สำเร็จ',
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
      aria-label="แบ่งงวดจ่ายคลังพักมูลค่า 4 ช่องทาง"
      className="rounded-[22px] bg-white border border-slate-900/10 p-5 text-slate-900"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3.5 border-b border-slate-900/[0.07]">
        <div>
          <div className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500">
            <span className="text-[#FF1A1A] font-black mr-1.5">04</span>
            4-RAIL ESCROW · 2-OF-3 KEYS
          </div>
          <h2 className="mt-1 text-base font-black tracking-tight text-slate-900">
            แบ่งจ่าย 7 งวดงานผ่าน 4 ช่องทางยังไง
          </h2>
        </div>

        <div className="sm:text-right shrink-0 text-[11px] text-slate-600 tabular-nums">
          <div className="font-bold text-slate-900">
            Layer 1: ฿{Math.round(plan.layer1DirectSatang / 100).toLocaleString('th-TH')}
          </div>
          <div>
            Layer 2: ฿{Math.round(plan.layer2SpreadSatang / 100).toLocaleString('th-TH')}
          </div>
        </div>
      </div>

      {/* 4-Rail Selector (Thick Underline, Wrapped on Mobile so All Rails Stay Visible) */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-3 pb-1 border-b border-slate-900/[0.07]">
        {RAIL_POLICIES.map((p) => {
          const isActive = p.id === rail;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setRail(p.id)}
              className={`min-h-[36px] pb-2 whitespace-nowrap text-xs border-b-2 transition-colors ${
                isActive
                  ? 'border-[#FF1A1A] font-black text-slate-900'
                  : 'border-transparent font-medium text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="text-[#FF1A1A] mr-1 tabular-nums">{p.code}</span>
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="py-3 border-b border-slate-900/[0.07] text-xs space-y-1">
        <div className="font-bold text-[#0284C7]">{activePolicy.shortCap}</div>
        <p className="text-slate-600">{activePolicy.note}</p>
        {plan.fxBufferSatang > 0 && (
          <p className="text-[#D97706] font-semibold tabular-nums">
            กัน FX Buffer 2%: ฿{Math.round(plan.fxBufferSatang / 100).toLocaleString('th-TH')}
          </p>
        )}
      </div>

      {/* 7 Milestones */}
      <div className="divide-y divide-slate-900/[0.07] text-xs">
        {plan.milestones.map((m) => (
          <div key={m.order} className="py-2.5 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-slate-900">{m.title}</div>
              <div className="text-[10.5px] text-slate-500 mt-0.5">{m.railHint}</div>
              {m.capWarning && (
                <div className="mt-1 flex items-center gap-1 text-[10.5px] font-semibold text-[#D97706]">
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                  <span>{m.capWarning}</span>
                </div>
              )}
            </div>
            <div className="text-right shrink-0 tabular-nums">
              <div className="font-extrabold text-slate-900">
                ฿{Math.round(m.amountSatang / 100).toLocaleString('th-TH')}
              </div>
              <div className="text-[10px] text-slate-500">{m.sharePct.toFixed(1)}%</div>
            </div>
          </div>
        ))}
      </div>

      {/* Layer 2 Waterfall */}
      <div className="pt-3 mt-1 border-t border-slate-900/[0.07] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 tabular-nums">
        <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
          <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
          UBS 10% ฿{Math.round(plan.ubsShareSatang / 100).toLocaleString('th-TH')} · Director 3% ฿
          {Math.round(plan.directorGovSatang / 100).toLocaleString('th-TH')} · ลูกขุน 2% ฿
          {Math.round(plan.juryPoolSatang / 100).toLocaleString('th-TH')}
        </span>
        <span>
          เพดาน Dot Coin ฿{Math.round(plan.maxDotCoinSatang / 100).toLocaleString('th-TH')}
        </span>
      </div>

      {/* Bridge Actions */}
      <div className="pt-4 mt-3 border-t border-slate-900/[0.07] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
          <Link href="/board" className="text-slate-700 hover:text-[#FF1A1A] inline-flex items-center gap-0.5">
            <span>แนบตั้งโจทย์บน /board</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link href="/wallet" className="text-[#0284C7] hover:underline inline-flex items-center gap-0.5">
            <span>ดูคลังพักมูลค่า /wallet</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          {existingProjectId && (
            <Link
              href={`/project/${existingProjectId}`}
              className="text-[#059669] hover:underline inline-flex items-center gap-0.5"
            >
              <span>เปิดหน้าโปรเจกต์ที่ผูกไว้</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <button
          type="button"
          disabled={committing || hasExistingEscrow}
          onClick={handleLockEscrowPlan}
          className={`min-h-[40px] px-4 rounded-full border bg-white text-xs font-bold inline-flex items-center gap-1.5 ${
            hasExistingEscrow
              ? 'border-[#059669]/40 text-[#059669] cursor-default'
              : 'border-slate-900 text-slate-900 hover:border-[#FF1A1A] hover:text-[#FF1A1A] disabled:opacity-55'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>
            {hasExistingEscrow
              ? 'ผูกแผน 7 งวดใน DB แล้ว'
              : committing
              ? 'กำลังสร้างแผน...'
              : 'บันทึกแผน 7 งวดเข้า Escrow'}
          </span>
        </button>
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
