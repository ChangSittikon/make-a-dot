'use client';

import React, { useCallback, useEffect, useState } from 'react';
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
  AlertTriangle,
} from 'lucide-react';
import { RAIL_SPECS, type RailKey } from './types';

interface ActiveMilestone {
  id: string;
  title: string;
  amountSatang: number;
  order: number;
  status: string;
  approvals: { id: string; signerRole: string; rail: string; approvedAt: string }[];
  defects: { id: string; severity: string; status: string }[];
  evidences: { id: string; kind: string }[];
}

interface ActiveVault {
  id: string;
  projectId: string;
  status: string;
  paymentMethod: string;
  totalAmountSatang: number;
  releasedSatang: number;
  totalOpenDefects: number;
  totalEvidence: number;
  project: {
    id: string;
    title: string;
    boqDocuments: { projectCode: string; netTotalWithVatSatang: number; directCostSatang: number }[];
  };
  milestones: ActiveMilestone[];
}

const RAIL_TO_DB: Record<RailKey, string> = {
  hybrid: 'HYBRID_4_RAIL',
  transfer: 'BANK_TRANSFER',
  cash: 'FIELD_CASH',
  crypto: 'USDT_SMART_VAULT',
  coin: 'DOT_COIN',
};

const ROLE_LABELS: { role: 'OWNER' | 'CONTRACTOR' | 'DIRECTOR'; label: string }[] = [
  { role: 'OWNER', label: 'เจ้าของ' },
  { role: 'CONTRACTOR', label: 'ช่าง' },
  { role: 'DIRECTOR', label: 'ผู้ตรวจ' },
];

const FALLBACK_TOTAL_THB = 120000;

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
  const [signerRole, setSignerRole] = useState<'OWNER' | 'CONTRACTOR' | 'DIRECTOR'>('OWNER');
  const [showDetails, setShowDetails] = useState(false);
  const [vault, setVault] = useState<ActiveVault | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const loadActiveVault = useCallback(async () => {
    try {
      const res = await fetch('/api/escrow/active', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data?.success) {
        setVault(data.vault ?? null);
      }
    } catch {
      // keep previous state on network error
    }
  }, []);

  useEffect(() => {
    let alive = true;
    fetch('/api/escrow/active', { cache: 'no-store' })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (alive && ok && data?.success) {
          setVault(data.vault ?? null);
        }
      })
      .catch(() => {
        // keep previous state on transient network error
      });
    return () => {
      alive = false;
    };
  }, []);

  const activeMilestone =
    vault?.milestones.find((m) => m.status !== 'RELEASED' && m.status !== 'APPROVED') ??
    vault?.milestones[0] ??
    null;

  const boqMeta = vault?.project.boqDocuments[0];
  const dealTotalThb = boqMeta?.netTotalWithVatSatang
    ? Math.round(boqMeta.netTotalWithVatSatang / 100)
    : vault
    ? Math.round(vault.totalAmountSatang / 100)
    : FALLBACK_TOTAL_THB;
  const layer1BoqThb = boqMeta?.directCostSatang
    ? Math.round(boqMeta.directCostSatang / 100)
    : Math.round(dealTotalThb * 0.83);
  const layer2ProfitThb = Math.max(0, dealTotalThb - layer1BoqThb);
  const governanceTotalThb =
    Math.round(layer2ProfitThb * 0.1) +
    Math.round(layer2ProfitThb * 0.03) +
    Math.round(layer2ProfitThb * 0.02);

  const spec = RAIL_SPECS.find((r) => r.id === selectedRail) ?? RAIL_SPECS[0];
  const milestoneThb = activeMilestone
    ? Math.round(activeMilestone.amountSatang / 100)
    : Math.round((dealTotalThb * spec.depositRatioPct) / 100);
  const requiredReserveThb =
    selectedRail === 'cash'
      ? Math.round(milestoneThb * 0.2)
      : selectedRail === 'crypto'
      ? Math.round(milestoneThb * 1.02)
      : selectedRail === 'coin'
      ? Math.round(layer2ProfitThb * 0.2)
      : milestoneThb;

  const signedRoles = new Set((activeMilestone?.approvals ?? []).map((a) => a.signerRole));
  const approvalCount = signedRoles.size;
  const isReleased =
    activeMilestone?.status === 'RELEASED' || activeMilestone?.status === 'APPROVED';
  const blockingDefects = (activeMilestone?.defects ?? []).filter(
    (d) => d.status === 'OPEN' && (d.severity === 'HIGH' || d.severity === 'CRITICAL')
  ).length;

  const handleSignRelease = async () => {
    if (!activeMilestone) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/milestones/${activeMilestone.id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signerRole,
          rail: RAIL_TO_DB[selectedRail],
          note: `ลงนามผ่านหน้ากระเป๋าเงิน (${spec.label})`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setFeedback({ kind: 'err', text: data?.error || 'ลงนามอนุมัติไม่สำเร็จ' });
      } else {
        setFeedback({
          kind: 'ok',
          text: data.releasedNow
            ? `ลงนามครบ ${data.approvalCount}/3 ฝ่าย — ปลดจ่ายงวดนี้ลงฐานข้อมูลแล้ว`
            : `บันทึกลายเซ็นฝ่าย${ROLE_LABELS.find((r) => r.role === signerRole)?.label}แล้ว (${data.approvalCount}/3)`,
        });
        await loadActiveVault();
      }
    } catch {
      setFeedback({ kind: 'err', text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="คลังพักมูลค่า 4 ช่องทาง"
      className="rounded-[22px] bg-white border border-slate-900/10 p-4 text-[#0F172A]"
    >
      <div className="space-y-2 pb-3 border-b border-slate-900/[0.07]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.12em] text-slate-500">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#059669]" />
            <span>{vault ? 'คลังจริง' : 'รอผูกงวด'}</span>
            <span className="text-[#FF1A1A] font-black tabular-nums">{spec.code}</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-extrabold tabular-nums shrink-0">
            <KeyRound className="w-3.5 h-3.5 text-[#0284C7]" />
            <span className={isReleased ? 'text-[#059669]' : 'text-[#D97706]'}>
              {activeMilestone ? `ลงนามแล้ว ${approvalCount}/3` : 'รอสร้างงวด'}
            </span>
          </div>
        </div>

        <h2 className="text-[15px] font-black tracking-tight text-[#0F172A] leading-snug break-words">
          {activeMilestone
            ? activeMilestone.title
            : `เงิน ฿${dealTotalThb.toLocaleString('th-TH')} จ่ายใครและปลดยังไง`}
        </h2>
      </div>

      {/* 5-mode channel switcher (4 required rails + hybrid) */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 pt-2 pb-0.5 border-b border-slate-900/[0.07]">
        {RAIL_SPECS.map((item) => {
          const isActive = item.id === selectedRail;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedRail(item.id);
                setFeedback(null);
              }}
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

      {/* Active rail summary + poster amount */}
      <div className="py-3.5 border-b border-slate-900/[0.07] space-y-2">
        <div>
          <div className="text-xs font-bold text-[#0284C7]">{spec.plainTitle}</div>
          <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">{spec.plainCap}</p>
        </div>

        <div>
          <div className="text-[10px] font-bold text-slate-500">
            {selectedRail === 'cash'
              ? 'เงินค้ำค่าธรรมเนียมงวดนี้ (20%)'
              : selectedRail === 'coin'
              ? 'เพดานแต้มสูงสุด (เฉพาะค่าดำเนินการ)'
              : 'ยอดงวดที่กันพักไว้'}
          </div>
          <div className="mt-0.5 text-[32px] font-black leading-[0.9] tracking-[-0.04em] text-[#0F172A] tabular-nums">
            ฿{requiredReserveThb.toLocaleString('th-TH')}
          </div>
        </div>

        {blockingDefects > 0 && (
          <div className="flex items-start gap-1.5 text-[11px] font-semibold text-[#D97706]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>มีจุดต้องแก้ไขระดับสูงค้าง {blockingDefects} รายการ ต้องปิดก่อนปลดจ่าย</span>
          </div>
        )}
      </div>

      {/* 3-row concise ledger */}
      <div className="divide-y divide-slate-900/[0.07] text-xs">
        <div className="py-2.5 flex items-center justify-between gap-2">
          <span className="text-slate-700 min-w-0">
            <span className="font-bold text-[#FF1A1A] mr-2 tabular-nums">01</span>
            ค่าก่อสร้างจริง
          </span>
          <span className="font-bold text-[#0F172A] tabular-nums shrink-0">
            ฿{layer1BoqThb.toLocaleString('th-TH')}
          </span>
        </div>
        <div className="py-2.5 flex items-center justify-between gap-2">
          <span className="text-slate-700 min-w-0">
            <span className="font-bold text-[#FF1A1A] mr-2 tabular-nums">02</span>
            ค่าดำเนินการและภาษี
          </span>
          <span className="font-bold text-[#0F172A] tabular-nums shrink-0">
            ฿{layer2ProfitThb.toLocaleString('th-TH')}
          </span>
        </div>
        <div className="py-2.5 flex items-center justify-between gap-2">
          <span className="text-slate-700 min-w-0">
            <span className="font-bold text-[#FF1A1A] mr-2 tabular-nums">03</span>
            ปลดจ่ายแล้วในโครงการ
          </span>
          <span className="font-bold text-[#059669] tabular-nums shrink-0">
            ฿{Math.round((vault?.releasedSatang ?? 0) / 100).toLocaleString('th-TH')}
          </span>
        </div>
      </div>

      {/* Signer selector + Sole Brand Red CTA */}
      <div className="pt-3 mt-1 border-t border-slate-900/[0.07] space-y-2.5">
        {activeMilestone && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-500 shrink-0">ลงนามในฐานะ</span>
            <div className="flex items-center gap-2">
              {ROLE_LABELS.map((item) => {
                const signed = signedRoles.has(item.role);
                const active = signerRole === item.role;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => setSignerRole(item.role)}
                    className={`min-h-[36px] px-2 text-xs border-b-2 transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#FF1A1A] font-black text-[#0F172A]'
                        : 'border-transparent font-medium text-slate-600'
                    }`}
                  >
                    {item.label}
                    {signed ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeMilestone ? (
          <button
            type="button"
            disabled={submitting || isReleased || signedRoles.has(signerRole)}
            onClick={handleSignRelease}
            className="w-full min-h-[42px] px-4 rounded-full bg-[#FF1A1A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97] disabled:opacity-55"
          >
            <span>
              {isReleased
                ? 'งวดนี้ปลดจ่ายครบ 2 ใน 3 แล้ว'
                : signedRoles.has(signerRole)
                ? 'ฝ่ายนี้ลงนามแล้ว (รอฝ่ายอื่น)'
                : submitting
                ? 'กำลังบันทึก...'
                : `ลงนามอนุมัติงวดนี้ (${approvalCount}/3)`}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <Link
            href="/boq"
            className="w-full min-h-[42px] px-4 rounded-full bg-[#FF1A1A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <span>ไปหน้าเช็กใบเสนอราคาและสร้างแผนงวด</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}

        {feedback && (
          <p
            className={`text-xs font-semibold ${
              feedback.kind === 'ok' ? 'text-[#059669]' : 'text-[#FF1A1A]'
            }`}
          >
            {feedback.text}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 text-[11px]">
          <Link
            href={vault ? `/project/${vault.projectId}` : '/boq'}
            className="min-h-[36px] inline-flex items-center font-bold text-[#0284C7] hover:underline"
          >
            {vault ? 'แนบหลักฐานและดูจุดแก้ไข' : 'เปิดหน้าเช็กใบเสนอราคา'}
          </Link>
          <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
            {isReleased ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#D97706]" />
            )}
            <span>{vault ? 'เชื่อมฐานข้อมูลจริง' : 'ยังไม่มีงวดจริง'}</span>
          </span>
        </div>
      </div>

      {/* Progressive disclosure */}
      <div className="pt-1 border-t border-slate-900/[0.07]">
        <button
          type="button"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((prev) => !prev)}
          className="w-full min-h-[38px] flex items-center justify-between gap-2 text-xs font-bold text-slate-700 hover:text-[#0F172A]"
        >
          <span>ดูเงื่อนไขบัญชี ภาษี และหลักฐานงวดงาน</span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 transition-transform ${
              showDetails ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>

        {showDetails && (
          <div className="pt-2 pb-1 space-y-1.5 text-[11px] text-slate-600 border-t border-slate-900/[0.06]">
            {vault && (
              <div className="font-semibold text-[#0F172A] break-words">
                โครงการ: {vault.project.title}
              </div>
            )}
            <p className="leading-relaxed">{spec.mechanism}</p>
            <div>
              <span className="font-semibold text-[#0F172A]">การจัดบัญชี: </span>
              {spec.accountingTag}
            </div>
            <div>
              <span className="font-semibold text-[#0F172A]">ระยะเวลาโอน: </span>
              {spec.settlementTime}
            </div>
            <div className="tabular-nums">
              กองทุนดูแลงานรวม (UBS/Director/ลูกขุน): ฿{governanceTotalThb.toLocaleString('th-TH')}
            </div>
            {vault && (
              <div className="tabular-nums">
                หลักฐานแนบทั้งหมด: {vault.totalEvidence} ไฟล์ · จุดแก้ไขค้าง: {vault.totalOpenDefects} รายการ
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
