'use client';

import React from 'react';
import Link from 'next/link';
import { Plus, Lock, Megaphone, ReceiptText, Wallet, AlertTriangle } from 'lucide-react';

interface WalletBalanceCardProps {
  balanceThb: number | null;
  lockedBalanceThb: number | null;
  loadError: string | null;
  isToppingUp: boolean;
  onRetry: () => void;
  onTopUp: () => void;
  onSelectTab: (tab: 'ESCROW' | 'HISTORY') => void;
}

export default function WalletBalanceCard({
  balanceThb,
  lockedBalanceThb,
  loadError,
  isToppingUp,
  onRetry,
  onTopUp,
  onSelectTab,
}: WalletBalanceCardProps) {
  const hasBalances = balanceThb !== null && lockedBalanceThb !== null;
  const totalAssetsThb = hasBalances ? balanceThb + lockedBalanceThb : null;

  return (
    <section className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-3.5">
      <div className="space-y-2 pb-3 border-b border-slate-900/[0.07]">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.12em] text-slate-500">
            <span
              className="w-2 h-2 bg-[#FF1A1A] rounded-full shrink-0 inline-block"
              style={{ animation: 'breathe 3s cubic-bezier(0.32, 0.72, 0, 1) infinite' }}
            />
            <span>ยอดเงินรวมของคุณ</span>
          </span>
          <span className="text-[10px] font-bold text-[#D97706] shrink-0">โหมดสาธิต</span>
        </div>

        <div className="flex items-baseline gap-1.5">
          <h1 className="text-[34px] font-black leading-[0.9] tracking-[-0.04em] text-[#0F172A] tabular-nums">
            {totalAssetsThb !== null
              ? `฿${totalAssetsThb.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`
              : '—'}
          </h1>
          {totalAssetsThb !== null && (
            <span className="text-xs font-semibold text-slate-500">บาท</span>
          )}
        </div>

        <p className="text-xs text-slate-500">
          เงินพักไว้ปลอดภัย ปล่อยจ่ายเมื่อตรวจงานผ่านเท่านั้น
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <Link
            href="/boq"
            className="min-h-[36px] px-3 rounded-full border border-[#FF1A1A] bg-white text-xs font-bold text-[#FF1A1A] hover:bg-[#FF1A1A] hover:text-white transition inline-flex items-center"
          >
            เช็กใบเสนอราคา
          </Link>
          <Link
            href="/pitch"
            className="min-h-[36px] px-3 rounded-full border border-slate-900/15 bg-white text-xs font-bold text-[#0F172A] hover:border-slate-900/40 transition inline-flex items-center"
          >
            ภาพรวมดีล
          </Link>
        </div>
      </div>

      {loadError && (
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#FF1A1A]">
          <span className="flex items-center gap-1.5 min-w-0">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span className="break-words">{loadError}</span>
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[36px] px-2 text-xs underline shrink-0"
          >
            ลองใหม่
          </button>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 text-center">
        <button
          type="button"
          onClick={onTopUp}
          disabled={isToppingUp}
          className="flex flex-col items-center gap-1.5 min-h-[44px] disabled:opacity-60"
        >
          <span className="w-11 h-11 rounded-full border border-[#FF1A1A]/30 bg-white flex items-center justify-center text-[#FF1A1A]">
            <Plus className="w-4 h-4" />
          </span>
          <span className="text-[10.5px] font-bold text-[#0F172A] leading-tight">
            {isToppingUp ? 'กำลังเติม' : 'เติมทดสอบ'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('ESCROW')}
          className="flex flex-col items-center gap-1.5 min-h-[44px]"
        >
          <span className="w-11 h-11 rounded-full border border-slate-900/10 bg-[#FAFAFB] flex items-center justify-center text-[#0F172A]">
            <Lock className="w-4 h-4" />
          </span>
          <span className="text-[10.5px] font-semibold text-slate-600 leading-tight">ล็อตมัดจำ</span>
        </button>

        <Link
          href="/board?tab=PROJECT"
          className="flex flex-col items-center gap-1.5 min-h-[44px]"
        >
          <span className="w-11 h-11 rounded-full border border-slate-900/10 bg-[#FAFAFB] flex items-center justify-center text-[#0F172A]">
            <Megaphone className="w-4 h-4" />
          </span>
          <span className="text-[10.5px] font-semibold text-slate-600 leading-tight">บอร์ดงาน</span>
        </Link>

        <button
          type="button"
          onClick={() => onSelectTab('HISTORY')}
          className="flex flex-col items-center gap-1.5 min-h-[44px]"
        >
          <span className="w-11 h-11 rounded-full border border-slate-900/10 bg-[#FAFAFB] flex items-center justify-center text-[#0F172A]">
            <ReceiptText className="w-4 h-4" />
          </span>
          <span className="text-[10.5px] font-semibold text-slate-600 leading-tight">ประวัติ</span>
        </button>
      </div>

      <div className="divide-y divide-slate-900/[0.07] border-t border-slate-900/[0.07] pt-1">
        <div className="py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs text-[#0F172A]">เงินพร้อมใช้</div>
              <div className="text-[10.5px] text-slate-500 truncate">ใช้มัดจำหรือถอนออกได้</div>
            </div>
          </div>
          <span className="font-extrabold text-sm tabular-nums text-[#059669] shrink-0">
            {balanceThb !== null
              ? `฿${balanceThb.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`
              : '—'}
          </span>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-red-50 text-[#FF1A1A] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs text-[#0F172A]">เงินพักรอตรวจรับ</div>
              <div className="text-[10.5px] text-slate-500 truncate">ปล่อยจ่ายเมื่อผ่านเงื่อนไข</div>
            </div>
          </div>
          <span className="font-extrabold text-sm tabular-nums text-[#FF1A1A] shrink-0">
            {lockedBalanceThb !== null
              ? `฿${lockedBalanceThb.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`
              : '—'}
          </span>
        </div>
      </div>
    </section>
  );
}
