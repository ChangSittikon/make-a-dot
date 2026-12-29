'use client';

import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Lock, ArrowLeftRight, ChevronDown } from 'lucide-react';
import type { WalletTransaction } from './types';

const STATUS_LABEL: Record<string, string> = {
  COMPLETED: 'สำเร็จ',
  PENDING: 'รอดำเนินการ',
  FAILED: 'ไม่สำเร็จ',
  REVERTED: 'ยกเลิกแล้ว',
};

function getTxMeta(tx: WalletTransaction) {
  switch (tx.type) {
    case 'DEPOSIT':
      return { label: 'เติมเงินเข้ากระเป๋า', Icon: ArrowDownLeft, iconCls: 'bg-emerald-50 text-[#059669]', amountCls: 'text-[#059669]' };
    case 'WITHDRAWAL':
      return { label: 'ถอนเงินออกจากกระเป๋า', Icon: ArrowUpRight, iconCls: 'bg-slate-100 text-[#0F172A]', amountCls: 'text-[#0F172A]' };
    case 'STAKE_HOLD':
      return { label: 'กันเงินมัดจำกลุ่มสั่งซื้อ', Icon: Lock, iconCls: 'bg-sky-50 text-[#0284C7]', amountCls: 'text-[#0284C7]' };
    case 'ESCROW_RELEASE':
      return { label: 'ปล่อยจ่ายจากบัญชีพัก', Icon: ArrowDownLeft, iconCls: 'bg-emerald-50 text-[#059669]', amountCls: 'text-[#059669]' };
    case 'TRANSFER':
      return {
        label: tx.amountThb >= 0 ? 'รับโอนเงิน' : 'โอนเงินออก',
        Icon: ArrowLeftRight,
        iconCls: tx.amountThb >= 0 ? 'bg-emerald-50 text-[#059669]' : 'bg-slate-100 text-[#0F172A]',
        amountCls: tx.amountThb >= 0 ? 'text-[#059669]' : 'text-[#0F172A]',
      };
    default:
      return { label: 'รายการเคลื่อนไหว', Icon: ArrowLeftRight, iconCls: 'bg-slate-100 text-slate-600', amountCls: 'text-[#0F172A]' };
  }
}

interface WalletHistoryCardProps {
  transactions: WalletTransaction[];
  loading: boolean;
}

export default function WalletHistoryCard({ transactions, loading }: WalletHistoryCardProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <section
      aria-label="ประวัติรายการเงิน"
      className="rounded-[22px] bg-white border border-slate-900/10 p-4 text-[#0F172A]"
    >
      <div className="pb-3 border-b border-slate-900/[0.07]">
        <div className="text-[10px] font-bold tracking-[0.12em] text-slate-500">
          <span className="text-[#FF1A1A] font-black mr-1.5 tabular-nums">03</span>
          ความเคลื่อนไหว
        </div>
        <h3 className="mt-0.5 text-[15px] font-black tracking-tight text-[#0F172A]">
          ประวัติรายการ
        </h3>
      </div>

      {loading ? (
        <p className="text-xs text-slate-500 py-6 text-center">กำลังโหลดประวัติ...</p>
      ) : transactions.length === 0 ? (
        <p className="text-xs text-slate-500 py-6 text-center">ยังไม่มีรายการความเคลื่อนไหว</p>
      ) : (
        <div className="divide-y divide-slate-900/[0.07] text-xs">
          {transactions.map((tx) => {
            const meta = getTxMeta(tx);
            const { Icon } = meta;
            const isExpanded = expandedId === tx.id;
            const amountPrefix = tx.type === 'STAKE_HOLD' ? 'พัก ' : tx.amountThb >= 0 ? '+' : '-';
            return (
              <div key={tx.id} className="py-2.5">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : tx.id)}
                  className="w-full min-h-[40px] flex items-center justify-between gap-2.5 text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${meta.iconCls}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-[#0F172A] truncate">{meta.label}</div>
                      <div className="text-[10.5px] text-slate-500 truncate">
                        {new Date(tx.createdAt).toLocaleString('th-TH')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`font-extrabold tabular-nums ${meta.amountCls}`}>
                      {amountPrefix}฿{Math.abs(tx.amountThb).toLocaleString('th-TH')}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                        isExpanded ? 'rotate-180 text-[#FF1A1A]' : ''
                      }`}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="mt-1 pl-[42px] text-[10.5px] text-slate-500 space-y-0.5 break-all">
                    {tx.referenceId && (
                      <div className="font-mono">รหัสอ้างอิง: {tx.referenceId}</div>
                    )}
                    <div>สถานะ: {STATUS_LABEL[tx.status] || tx.status}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
