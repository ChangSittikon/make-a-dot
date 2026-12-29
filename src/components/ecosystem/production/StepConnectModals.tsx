'use client';

import React from 'react';
import Link from 'next/link';
import { PhoneFramePortal } from '@/components/shared/PhoneFramePortal';
import {
  CheckCircle2,
  Shield,
  Lock,
  Wallet,
  ExternalLink,
  X,
  Megaphone,
} from 'lucide-react';

export interface StepConnectPoolRoom {
  id: string;
  productName: string;
  modelName: string;
  members: number;
  moqTotalUnits: number;
  unitLabel: string;
  lotCost: number;
  depositPercent: number;
  unitsPerMember: number;
  escrowLockedThb: number;
  factoryName: string;
  purchaseOrderNo?: string | null;
  poIssuedAt?: string | null;
}

interface ModeOption {
  id: string;
  title: string;
}

interface StepConnectCreateRoomModalProps {
  isOpen: boolean;
  productName: string;
  modes: ModeOption[];
  formMode: string;
  formNote: string;
  formFactoryName: string;
  formTargetCost: string;
  formMoqUnits: string;
  formUnitLabel: string;
  formTargetMembers: string;
  formDepositPct: string;
  formPublishBoard: boolean;
  previewDepositPerMember: number;
  busy: boolean;
  onModeChange: (val: string) => void;
  onNoteChange: (val: string) => void;
  onFactoryNameChange: (val: string) => void;
  onTargetCostChange: (val: string) => void;
  onMoqUnitsChange: (val: string) => void;
  onTargetMembersChange: (val: string) => void;
  onDepositPctChange: (val: string) => void;
  onPublishBoardChange: (val: boolean) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function StepConnectCreateRoomModal({
  isOpen,
  productName,
  modes,
  formMode,
  formNote,
  formFactoryName,
  formTargetCost,
  formMoqUnits,
  formUnitLabel,
  formTargetMembers,
  formDepositPct,
  formPublishBoard,
  previewDepositPerMember,
  busy,
  onModeChange,
  onNoteChange,
  onFactoryNameChange,
  onTargetCostChange,
  onMoqUnitsChange,
  onTargetMembersChange,
  onDepositPctChange,
  onPublishBoardChange,
  onClose,
  onSubmit,
}: StepConnectCreateRoomModalProps) {
  if (!isOpen) return null;

  return (
    <PhoneFramePortal>
      {(inFrame) => (
        <div
          className={`${inFrame ? 'absolute inset-0' : 'fixed inset-0'} z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 font-prompt`}
          onClick={onClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="เปิดห้องรวมล็อตใหม่"
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-900/12 rounded-[22px] max-w-[398px] w-full p-4 shadow-2xl space-y-3.5 max-h-[88%] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-900/[0.08]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 bg-[#FF1A1A] rounded-full shrink-0" />
                <h3 className="text-sm font-black text-[#0F172A] truncate">
                  เปิดห้องรวมล็อตใหม่
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่าง"
                className="w-9 h-9 rounded-full border border-slate-900/10 flex items-center justify-center text-slate-600 hover:border-[#FF1A1A] hover:text-[#FF1A1A] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={onSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                  รูปแบบการรวมกลุ่ม
                </label>
                <select
                  value={formMode}
                  onChange={(e) => onModeChange(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] font-medium"
                >
                  {modes.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                  ชื่อห้อง / สเปกที่ต้องการรวมล็อต
                </label>
                <input
                  type="text"
                  placeholder={`เช่น รวมล็อตสั่งผลิต ${productName}`}
                  value={formNote}
                  onChange={(e) => onNoteChange(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                  โรงงานผู้รับผลิต
                </label>
                <input
                  type="text"
                  value={formFactoryName}
                  onChange={(e) => onFactoryNameChange(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                    มูลค่าทั้งล็อต (บาท)
                  </label>
                  <input
                    type="number"
                    value={formTargetCost}
                    onChange={(e) => onTargetCostChange(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] tabular-nums font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                    จำนวนขั้นต่ำ ({formUnitLabel})
                  </label>
                  <input
                    type="number"
                    value={formMoqUnits}
                    onChange={(e) => onMoqUnitsChange(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] tabular-nums font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                    จำนวนคนหาร (คน)
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={50}
                    value={formTargetMembers}
                    onChange={(e) => onTargetMembersChange(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] tabular-nums font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                    มัดจำพักไว้ (%)
                  </label>
                  <select
                    value={formDepositPct}
                    onChange={(e) => onDepositPctChange(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] font-bold"
                  >
                    <option value="30">30% (มาตรฐาน)</option>
                    <option value="50">50% (ครึ่งราคา)</option>
                    <option value="100">100% (เต็มจำนวน)</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-[16px] bg-[#FAFAFB] border border-slate-900/[0.09] space-y-1">
                <div className="font-bold text-[#0F172A] flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#FF1A1A] shrink-0" />
                    <span>มัดจำต่อคน</span>
                  </span>
                  <span className="text-sm font-black tabular-nums text-[#FF1A1A]">
                    ฿{previewDepositPerMember.toLocaleString('th-TH')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-snug tabular-nums">
                  เมื่อครบ {formTargetMembers} คน ระบบล็อกมัดจำรวม ฿
                  {(previewDepositPerMember * Math.max(2, Number(formTargetMembers) || 5)).toLocaleString('th-TH')}
                  และออกใบสั่งผลิตทันที
                </p>
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-[16px] bg-[#FAFAFB] border border-slate-900/[0.07] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formPublishBoard}
                  onChange={(e) => onPublishBoardChange(e.target.checked)}
                  className="mt-0.5 accent-[#FF1A1A]"
                />
                <div className="min-w-0">
                  <span className="font-bold text-[#0F172A] flex items-center gap-1.5">
                    <Megaphone className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    <span>ประกาศหาแนวร่วมบนหน้าบอร์ด</span>
                  </span>
                  <span className="text-[11px] text-slate-500 leading-snug block mt-0.5">
                    ให้คนอื่นกดเข้าร่วมห้องรวมล็อตนี้ได้ทันที
                  </span>
                </div>
              </label>

              <div className="pt-1 flex flex-col gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[42px] px-4 rounded-full bg-[#FF1A1A] hover:opacity-95 text-white font-bold flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {busy
                      ? 'กำลังเปิดห้องและล็อกมัดจำ...'
                      : `ยืนยันเปิดห้อง · มัดจำ ฿${previewDepositPerMember.toLocaleString('th-TH')}`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full min-h-[40px] rounded-full font-bold text-slate-600 hover:bg-[#FAFAFB]"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PhoneFramePortal>
  );
}

interface StepConnectPoModalProps {
  room: StepConnectPoolRoom | null;
  onClose: () => void;
}

export function StepConnectPoModal({ room, onClose }: StepConnectPoModalProps) {
  if (!room) return null;

  return (
    <PhoneFramePortal>
      {(inFrame) => (
        <div
          className={`${inFrame ? 'absolute inset-0' : 'fixed inset-0'} z-[100] bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 font-prompt`}
          onClick={onClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="ใบสั่งผลิตโรงงาน"
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-900/15 rounded-[22px] max-w-[398px] w-full p-4 shadow-2xl space-y-3.5 max-h-[88%] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-900/[0.08]">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#059669] mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ออกใบสั่งผลิตแล้ว
                </span>
                <h3 className="text-sm font-black text-[#0F172A] truncate">
                  ใบสั่งผลิต #{room.purchaseOrderNo}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {room.poIssuedAt
                    ? new Date(room.poIssuedAt).toLocaleString('th-TH')
                    : new Date().toLocaleString('th-TH')}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่าง"
                className="w-9 h-9 rounded-full border border-slate-900/10 flex items-center justify-center text-slate-600 hover:border-[#FF1A1A] hover:text-[#FF1A1A] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-[18px] bg-[#FAFAFB] border border-slate-900/[0.08] divide-y divide-slate-900/[0.07] text-xs">
              <div className="p-3">
                <div className="text-[10.5px] text-slate-500 font-bold">ผู้สั่งผลิต</div>
                <div className="font-bold text-[#0F172A] mt-0.5">
                  สมาชิกรวมล็อตครบ {room.members} ท่าน
                </div>
                <div className="text-[11px] text-[#059669] font-bold mt-0.5">
                  ล็อกเงินมัดจำครบ 100%
                </div>
              </div>
              <div className="p-3">
                <div className="text-[10.5px] text-slate-500 font-bold">โรงงานผู้รับผลิต</div>
                <div className="font-bold text-[#0F172A] mt-0.5">{room.factoryName}</div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  ส่งใบสั่งผลิตเข้าสู่ระบบโรงงานแล้ว
                </div>
              </div>
            </div>

            <div className="rounded-[18px] bg-white border border-slate-900/10 divide-y divide-slate-900/[0.07] text-xs overflow-hidden">
              <div className="px-3 py-2 flex justify-between gap-2">
                <span className="text-slate-500 shrink-0">สินค้า</span>
                <span className="font-bold text-[#0F172A] text-right">{room.productName}</span>
              </div>
              <div className="px-3 py-2 flex justify-between gap-2">
                <span className="text-slate-500 shrink-0">รายการ</span>
                <span className="font-bold text-[#0F172A] text-right">{room.modelName}</span>
              </div>
              <div className="px-3 py-2 flex justify-between gap-2">
                <span className="text-slate-500 shrink-0">ปริมาณรวม</span>
                <span className="font-bold tabular-nums text-[#0F172A] text-right">
                  {room.moqTotalUnits.toLocaleString('th-TH')} {room.unitLabel} ({room.unitsPerMember.toLocaleString('th-TH')}/คน)
                </span>
              </div>
              <div className="px-3 py-2 flex justify-between gap-2">
                <span className="text-slate-500">มูลค่าทั้งล็อต</span>
                <span className="font-bold tabular-nums text-[#0F172A]">
                  ฿{room.lotCost.toLocaleString('th-TH')}
                </span>
              </div>
              <div className="px-3 py-2.5 flex justify-between gap-2 bg-[#FAFAFB]">
                <span className="font-bold text-[#059669]">มัดจำที่ล็อกไว้ ({room.depositPercent}%)</span>
                <span className="font-black tabular-nums text-[#059669] text-sm">
                  ฿{room.escrowLockedThb.toLocaleString('th-TH')}
                </span>
              </div>
            </div>

            <div className="rounded-[18px] bg-[#FAFAFB] border border-slate-900/[0.08] p-3 space-y-1.5 text-[11.5px]">
              <div className="font-bold text-[#0F172A] flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#059669] shrink-0" />
                <span>การคุ้มครองเงินมัดจำ 3 งวด</span>
              </div>
              <div className="space-y-1 text-slate-600">
                <div className="flex items-center justify-between gap-2">
                  <span>1. โรงงานยืนยันคิวผลิต</span>
                  <span className="text-[10.5px] font-bold text-[#059669] shrink-0">พร้อมเบิกงวดแรก</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>2. ตรวจรับคุณภาพผ่าน</span>
                  <span className="text-[10.5px] font-bold text-slate-500 shrink-0">พักไว้</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>3. ส่งถึงมือครบทุกคน</span>
                  <span className="text-[10.5px] font-bold text-slate-500 shrink-0">พักไว้</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/wallet"
                  className="min-h-[40px] px-3 rounded-full bg-white border border-slate-900/15 text-[#0F172A] text-[11.5px] font-bold flex items-center justify-center gap-1.5"
                >
                  <Wallet className="w-3.5 h-3.5 text-[#FF1A1A]" />
                  <span>ดูกระเป๋าเงิน</span>
                </Link>
                <Link
                  href="/board?tab=PROJECT"
                  className="min-h-[40px] px-3 rounded-full bg-white border border-slate-900/15 text-[#0F172A] text-[11.5px] font-bold flex items-center justify-center gap-1.5"
                >
                  <span>ดูบนบอร์ด</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[42px] rounded-full bg-[#0F172A] text-white text-xs font-bold"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </PhoneFramePortal>
  );
}
