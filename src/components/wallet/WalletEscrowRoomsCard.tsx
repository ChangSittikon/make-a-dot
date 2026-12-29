'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import type { WalletGroupRoom } from './types';

interface WalletEscrowRoomsCardProps {
  rooms: WalletGroupRoom[];
  loading: boolean;
}

export default function WalletEscrowRoomsCard({ rooms, loading }: WalletEscrowRoomsCardProps) {
  const [expandedRoomId, setExpandedRoomId] = useState<string | null>(null);

  return (
    <section
      aria-label="กลุ่มรวมสั่งซื้อและผลิต"
      className="rounded-[22px] bg-white border border-slate-900/10 p-4 text-[#0F172A]"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-900/[0.07]">
        <div>
          <div className="text-[10px] font-bold tracking-[0.12em] text-slate-500">
            <span className="text-[#FF1A1A] font-black mr-1.5 tabular-nums">02</span>
            รวมกลุ่มสั่งผลิต
          </div>
          <h3 className="mt-0.5 text-[15px] font-black tracking-tight text-[#0F172A]">
            กลุ่มมัดจำที่เปิดอยู่
          </h3>
        </div>
        <Link
          href="/ecosystem"
          className="min-h-[36px] inline-flex items-center text-xs font-bold text-[#FF1A1A] hover:underline shrink-0"
        >
          + เปิดกลุ่มเพิ่ม
        </Link>
      </div>

      {loading ? (
        <p className="text-xs text-slate-500 py-6 text-center">กำลังโหลดรายการ...</p>
      ) : rooms.length === 0 ? (
        <p className="text-xs text-slate-500 py-6 text-center">ยังไม่มีกลุ่มรวมสั่งซื้อที่เปิดอยู่</p>
      ) : (
        <div className="divide-y divide-slate-900/[0.07]">
          {rooms.map((rm) => {
            const isPoSent = rm.status === 'ESCROW_LOCKED_PO_SENT';
            const isExpanded = expandedRoomId === rm.id;
            return (
              <div key={rm.id} className="py-3 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-xs text-[#0F172A] leading-snug break-words">
                      {rm.modelName}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {rm.productName}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-[10.5px] font-extrabold ${
                      isPoSent ? 'text-[#059669]' : 'text-[#D97706]'
                    }`}
                  >
                    {isPoSent
                      ? 'ส่งใบสั่งแล้ว'
                      : `รอครบ ${rm.members}/${rm.targetMembers}`}
                  </span>
                </div>

                <div className="grid grid-cols-3 divide-x divide-slate-900/[0.07] pt-1 text-center">
                  <div className="px-1 min-w-0">
                    <p className="text-[10px] font-bold text-slate-500">มัดจำ/คน</p>
                    <p className="text-xs font-extrabold text-[#FF1A1A] tabular-nums mt-0.5 truncate">
                      ฿{rm.depositPerMemberThb?.toLocaleString('th-TH')}
                    </p>
                  </div>
                  <div className="px-1 min-w-0">
                    <p className="text-[10px] font-bold text-slate-500">เงินพักรวม</p>
                    <p className="text-xs font-extrabold text-[#059669] tabular-nums mt-0.5 truncate">
                      ฿{rm.escrowLockedThb?.toLocaleString('th-TH')}
                    </p>
                  </div>
                  <div className="px-1 min-w-0">
                    <p className="text-[10px] font-bold text-slate-500">ยอดรวมล็อต</p>
                    <p className="text-xs font-extrabold text-[#0F172A] tabular-nums mt-0.5 truncate">
                      ฿{rm.lotCost?.toLocaleString('th-TH')}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedRoomId(isExpanded ? null : rm.id)}
                  className="w-full min-h-[36px] flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-600 hover:text-[#0F172A]"
                >
                  <span>ดูรายละเอียดโรงงานและใบสั่ง</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isExpanded ? 'rotate-180 text-[#FF1A1A]' : ''
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="text-[11px] text-slate-600 space-y-1 pb-1">
                    <div className="break-words">
                      <span className="text-slate-500">โรงงาน: </span>
                      <span className="font-semibold text-[#0F172A]">{rm.factoryName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">สมาชิก: </span>
                      <span className="font-semibold tabular-nums">
                        {rm.members} / {rm.targetMembers} คน
                      </span>
                    </div>
                    {rm.purchaseOrderNo && (
                      <div className="font-mono text-[10.5px] text-[#059669] break-all">
                        เลขใบสั่งผลิต (PO): {rm.purchaseOrderNo}
                      </div>
                    )}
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
